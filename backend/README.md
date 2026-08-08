# DocMind — Backend (Spring Boot + Spring AI + pgvector + OpenAI)

A production-grade Retrieval-Augmented Generation (RAG) backend built with **Spring Boot 3.3**, **Spring AI (1.0.0-M6)**, **PostgreSQL (`pgvector`)**, and **OpenAI (`gpt-4o-mini` & `text-embedding-3-small`)**.

---

## 🚀 Features

- **Document Ingestion & Multi-Format Parsing**:
  - Direct parsing for **PDFs** (with page-level metadata) using Spring AI's `PagePdfDocumentReader`.
  - Universal parsing for **DOCX, TXT, Markdown, CSV, HTML** via Apache Tika (`TikaDocumentReader`).
  - Chunking with `TokenTextSplitter` (configurable chunk size and overlap).
  - Metadata enrichment on every chunk (`documentId`, `fileName`, `chunkIndex`, `pageNumber`).
- **Vector Storage**:
  - PostgreSQL with `pgvector` extension and HNSW indexing for cosine similarity retrieval.
- **RAG & Conversational Q&A**:
  - Context retrieval with Top-K and similarity threshold filtering.
  - Option to scope questions across **all documents** or restrict to a **specific document ID**.
  - Grounded prompt engineering preventing hallucinations.
  - Source citations (file name, page number, snippet, and similarity score).
  - **Token-by-Token Streaming** over Server-Sent Events (SSE).
- **Document Management**:
  - Upload single or multiple documents.
  - List all uploaded documents with indexing status (`UPLOADING`, `PROCESSING`, `INDEXED`, `FAILED`).
  - Delete document metadata with cascade vector store purging.
- **Developer Experience**:
  - Built-in Swagger UI / OpenAPI docs at `/swagger-ui.html`.
  - Centralized Global Exception Handling (`RFC 7807` compatible responses).
  - CORS support for frontend integration.

---

## 🛠️ Prerequisites

1. **Java 21+** (e.g. Amazon Corretto 21 or 25)
2. **Docker & Docker Compose** (for PostgreSQL + pgvector)
3. **OpenAI API Key**

---

## 📦 Quick Start

### 1. Start PostgreSQL with pgvector
```bash
docker compose up -d
```
This starts PostgreSQL 16 on port `5432` and automatically creates the database `ask_your_docs_db` with `vector` and `uuid-ossp` extensions enabled.

### 2. Set OpenAI API Key
```bash
export OPENAI_API_KEY="sk-your-openai-api-key"
```

*(Optional custom configuration via environment variables)*:
```bash
export DB_HOST="localhost"
export DB_PORT="5432"
export DB_NAME="ask_your_docs_db"
export DB_USER="postgres"
export DB_PASSWORD="password"
export OPENAI_CHAT_MODEL="gpt-4o-mini"
export OPENAI_EMBEDDING_MODEL="text-embedding-3-small"
```

### 3. Build & Run Backend
```bash
./mvnw clean spring-boot:run
```

The application will start on **`http://localhost:8080`**.

---

## 📖 API Documentation (Swagger UI)

Interactive Swagger documentation is available at:
👉 **[http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)**

---

## 📡 Key REST Endpoints & Examples

### 1. Upload a Document
```bash
curl -X POST http://localhost:8080/api/v1/documents/upload \
  -F "file=@/path/to/your/document.pdf"
```

### 2. Upload Multiple Documents
```bash
curl -X POST http://localhost:8080/api/v1/documents/upload-multiple \
  -F "files=@file1.pdf" \
  -F "files=@file2.docx"
```

### 3. List All Documents
```bash
curl http://localhost:8080/api/v1/documents
```

### 4. Ask a Question (RAG with Citations)
```bash
curl -X POST http://localhost:8080/api/v1/chat/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What are the key terms in the agreement?",
    "documentId": "optional-document-uuid",
    "topK": 4,
    "minSimilarity": 0.65
  }'
```

**Response Example:**
```json
{
  "success": true,
  "message": "Query answered successfully",
  "data": {
    "answer": "According to Section 4.2 of the agreement, the payment terms are Net 30 days...",
    "conversationId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "citations": [
      {
        "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
        "fileName": "Contract.pdf",
        "chunkIndex": 3,
        "pageNumber": 4,
        "snippet": "Section 4.2: Payment Terms. Client shall remit payment within thirty (30) days...",
        "similarityScore": 0.892
      }
    ],
    "responseTimeMs": 1420
  }
}
```

### 5. Stream Real-Time Answer Tokens (SSE)
```bash
curl -N -X POST http://localhost:8080/api/v1/chat/stream \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Summarize the conclusion section"
  }'
```

### 6. Semantic Similarity Search (Raw vector matches)
```bash
curl -X POST http://localhost:8080/api/v1/search/similarity \
  -H "Content-Type: application/json" \
  -d '{
    "query": "liability limits",
    "topK": 5
  }'
```

### 7. Delete Document
```bash
curl -X DELETE http://localhost:8080/api/v1/documents/{documentId}
```
*(Deletes the document metadata and automatically purges all related vector embeddings from pgvector).*
