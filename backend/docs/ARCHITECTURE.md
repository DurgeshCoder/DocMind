# 🏛️ System Architecture

This document describes the end-to-end architectural design of the **Ask Your Documents** backend, covering the ingestion pipeline, vector storage, RAG retrieval mechanism, and database schemas.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients ["Clients"]
        WebUI["Web / Single Page Application"]
        MobileApp["Mobile / API Consumer"]
    end

    subgraph SpringBoot ["Spring Boot 3.3.5 Backend (Java 21)"]
        direction TB
        subgraph Controllers ["Controllers Layer"]
            DocCtrl["DocumentController\n(/api/v1/documents)"]
            ChatCtrl["ChatController\n(/api/v1/chat, /api/v1/search)"]
        end

        subgraph Services ["Service Layer"]
            ParserSvc["DocumentParserService\n(PDFBox + Apache Tika)"]
            IngestSvc["DocumentIngestionService\n(TokenTextSplitter)"]
            MetaSvc["DocumentMetadataService\n(CRUD & Cascade Purge)"]
            RagSvc["RagService\n(Vector Search & LLM Orchestration)"]
        end

        subgraph Repositories ["Persistence Layer"]
            MetaRepo["DocumentMetadataRepository (JPA)"]
            JdbcTpl["JdbcTemplate (Vector Purge)"]
        end
    end

    subgraph ExternalAI ["OpenAI Cloud API"]
        EmbeddingAPI["Embeddings API\n(text-embedding-3-small, 1536 dims)"]
        ChatAPI["Chat Completions API\n(gpt-4o-mini / gpt-4o)"]
    end

    subgraph Database ["PostgreSQL 16 Database"]
        MetaTable[("document_metadata Table\n(Relational)")]
        VectorTable[("vector_store Table\n(pgvector HNSW Index)")]
    end

    Clients --> Controllers
    DocCtrl --> MetaSvc
    DocCtrl --> ParserSvc
    DocCtrl --> IngestSvc
    ChatCtrl --> RagSvc

    MetaSvc --> MetaRepo
    MetaSvc --> JdbcTpl
    IngestSvc --> EmbeddingAPI
    IngestSvc --> VectorTable
    IngestSvc --> MetaRepo

    RagSvc --> EmbeddingAPI
    RagSvc --> VectorTable
    RagSvc --> ChatAPI

    MetaRepo --> MetaTable
    JdbcTpl --> VectorTable
```

---

## 2. Ingestion Pipeline (Upload & Indexing)

The document ingestion pipeline transforms raw uploaded files into searchable high-dimensional vector embeddings stored in PostgreSQL.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Controller as DocumentController
    participant MetaService as DocumentMetadataService
    participant Parser as DocumentParserService
    participant Ingestion as DocumentIngestionService
    participant OpenAI as OpenAI Embeddings
    participant DB as PostgreSQL (pgvector & JPA)

    User->>Controller: POST /api/v1/documents/upload (MultipartFile)
    Controller->>MetaService: uploadAndProcess(file)
    MetaService->>DB: Save DocumentMetadata (status: UPLOADING)
    MetaService->>Parser: parse(file)
    Note over Parser: Route by format (PDFBox / Apache Tika)
    Parser-->>MetaService: List<Document> (raw text + page meta)
    MetaService->>Ingestion: ingest(metadata, parsedDocs)
    Ingestion->>DB: Update status: PROCESSING
    Note over Ingestion: TokenTextSplitter (chunkSize: 600, overlap: 100)
    Note over Ingestion: Enrich metadata (docId, fileName, chunkIndex, page)
    Ingestion->>OpenAI: Request embeddings for chunks (1536 dims)
    OpenAI-->>Ingestion: Return vector arrays
    Ingestion->>DB: Write vectors + payload to vector_store
    Ingestion->>DB: Update status: INDEXED, totalChunks: N
    Ingestion-->>MetaService: chunksCreated
    MetaService-->>Controller: DocumentUploadResponseDto
    Controller-->>User: HTTP 201 Created (documentId, status: INDEXED)
```

---

## 3. Retrieval-Augmented Generation (RAG) Query Pipeline

When a user asks a question, the RAG pipeline dynamically fetches relevant context chunks from the vector database and presents them to OpenAI's chat model.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Controller as ChatController
    participant RagService as RagService
    participant OpenAI_Embed as OpenAI Embedding API
    participant PGVector as PostgreSQL (vector_store)
    participant OpenAI_Chat as OpenAI Chat API

    User->>Controller: POST /api/v1/chat/query {question, documentId?}
    Controller->>RagService: askQuestion(request)
    RagService->>OpenAI_Embed: Generate embedding for user question
    OpenAI_Embed-->>RagService: 1536-dim vector
    RagService->>PGVector: Cosine similarity search (HNSW index, Top-K, threshold)
    Note over PGVector: Optional metadata filter: documentId == ?
    PGVector-->>RagService: Matched Document chunks with similarity scores
    Note over RagService: Extract citations (fileName, page, chunkIndex, snippet)
    Note over RagService: Assemble grounded prompt with system constraints & context
    RagService->>OpenAI_Chat: Send prompt to LLM (gpt-4o-mini)
    OpenAI_Chat-->>RagService: Grounded Answer
    RagService-->>Controller: ChatResponseDto (answer, citations, responseTimeMs)
    Controller-->>User: HTTP 200 OK
```

---

## 4. Streaming Token Pipeline (Server-Sent Events)

For low-latency user interfaces, the streaming endpoint (`/api/v1/chat/stream`) transmits tokens to the client in real-time as they are generated by OpenAI.

```mermaid
sequenceDiagram
    autonumber
    actor Client as Frontend Client (EventSource / Fetch Stream)
    participant Controller as ChatController
    participant RagService as RagService
    participant VectorStore as PostgreSQL pgvector
    participant OpenAI as OpenAI Chat Model

    Client->>Controller: POST /api/v1/chat/stream (Accept: text/event-stream)
    Controller->>RagService: streamQuestionAnswer(request)
    RagService->>VectorStore: Retrieve context chunks
    VectorStore-->>RagService: Relevant chunks
    RagService->>OpenAI: chatClient.prompt().stream()
    loop Token Generation
        OpenAI-->>RagService: Token chunk
        RagService-->>Controller: Flux<String>
        Controller-->>Client: data: [token]
    end
    Client->>Client: Render markdown incrementally
```

---

## 5. Database Schema Design

The system leverages PostgreSQL for both relational metadata and vector storage.

### 5.1 Relational Table: `document_metadata`

Tracks uploaded files, processing lifecycle, and indexing statistics.

```sql
CREATE TABLE document_metadata (
    id UUID PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(255) NOT NULL,
    file_size BIGINT,
    total_pages INTEGER,
    total_chunks INTEGER,
    status VARCHAR(50) NOT NULL, -- UPLOADING, PROCESSING, INDEXED, FAILED
    error_message VARCHAR(1000),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP
);
```

### 5.2 Vector Table: `vector_store` (Managed by Spring AI `PgVectorStore`)

Stores vector embeddings alongside JSONB document metadata.

```sql
CREATE TABLE vector_store (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT,
    metadata JSONB,
    embedding VECTOR(1536) -- Matches OpenAI text-embedding-3-small
);

-- HNSW Index for ultra-fast Approximate Nearest Neighbor (ANN) search
CREATE INDEX IF NOT EXISTS vector_store_hnsw_index 
ON vector_store USING hnsw (embedding vector_cosine_ops);
```

#### Metadata JSONB Structure Example:
```json
{
  "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
  "fileName": "Annual_Report_2025.pdf",
  "contentType": "application/pdf",
  "chunkIndex": 4,
  "pageNumber": 12,
  "distance": 0.142
}
```

---

## 6. Cascade Vector Cleanup Architecture

When a document is deleted via `DELETE /api/v1/documents/{id}`:
1. `DocumentMetadataService` queries `document_metadata` by UUID.
2. Executes a targeted SQL deletion on the vector store:
   ```sql
   DELETE FROM vector_store WHERE metadata->>'documentId' = ?;
   ```
3. Removes the `document_metadata` row inside a managed `@Transactional` boundary.
4. Ensures no orphaned vector embeddings remain in storage.
