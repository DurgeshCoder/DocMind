# 🛠️ Technology Stack & Core Concepts

This document provides a deep dive into the technologies, libraries, algorithms, and models powering the **Ask Your Documents** backend.

---

## 1. Technology Overview

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Runtime** | Java | 21 / 25 (Amazon Corretto) | High-performance modern Java runtime with virtual threads and language enhancements. |
| **Framework** | Spring Boot | 3.3.5 | Core enterprise application framework with auto-configuration, dependency injection, and embedded Tomcat. |
| **AI Abstraction** | Spring AI | 1.0.0-M6 | Standardized Java abstraction for Large Language Models, Embedding models, and Vector Databases. |
| **Vector Store** | PostgreSQL + `pgvector` | 16 (HNSW Index) | High-performance vector database integrated directly into PostgreSQL. |
| **Embedding Model** | OpenAI `text-embedding-3-small` | 1536 dimensions | Generates compact, highly expressive vector embeddings from text chunks. |
| **Chat LLM** | OpenAI `gpt-4o-mini` / `gpt-4o` | Latest | High-speed, cost-effective reasoning model for generating grounded natural language answers. |
| **Document Parsers** | Apache PDFBox & Apache Tika | 3.0.x / 3.0.0 | Extracts structured text and page metadata from PDF, DOCX, TXT, MD, CSV, and HTML. |
| **Persistence** | Spring Data JPA / Hibernate | 6.x | Manages relational document metadata and status tracking. |
| **Reactive Streams** | Project Reactor | 3.6.x | Powers real-time token streaming (`Flux<String>`) over Server-Sent Events (SSE). |
| **API Documentation** | SpringDoc OpenAPI / Swagger UI | 2.6.0 | Interactive API documentation and sandbox testing UI at `/swagger-ui.html`. |
| **Containerization** | Docker & Docker Compose | Latest | Reproducible vector database infrastructure setup with zero manual installation. |

---

## 2. Deep Dive: Key Architectural Components

### 2.1 Spring AI (1.0.0-M6)
Spring AI provides first-class portable abstractions for building AI applications in Java:
- **`ChatClient`**: Fluent, composable API for executing synchronous or streaming prompts against LLMs with default system prompts.
- **`VectorStore` (`PgVectorStore`)**: Generic vector store interface supporting indexing, similarity search, top-k filtering, and filter expressions.
- **`TokenTextSplitter`**: Tokenizer-aware document chunker that splits long texts into manageable blocks while preserving word and sentence boundaries.
- **Document Readers**: Specialized readers (`PagePdfDocumentReader`, `TikaDocumentReader`) converting raw binary input streams into standard `org.springframework.ai.document.Document` objects.

---

### 2.2 PostgreSQL with `pgvector` & HNSW Indexing

#### What is `pgvector`?
`pgvector` is an open-source extension for PostgreSQL that enables storing vector embeddings and querying them via exact or approximate nearest neighbor (ANN) search.

#### Why HNSW (Hierarchical Navigable Small World)?
We configure the vector store to use **HNSW** indexing with cosine distance:
```sql
CREATE INDEX ON vector_store USING hnsw (embedding vector_cosine_ops);
```
- **Advantages of HNSW over IVFFlat**:
  - HNSW constructs a multi-layer graph where nearest neighbors can be found in logarithmic time $O(\log N)$.
  - Provides superior query recall (>95%) and ultra-low latency even as document collections grow into hundreds of thousands of vectors.
  - Requires no pre-clustering / training step.

#### Cosine Distance vs Euclidean Distance
Cosine distance measures the cosine of the angle between two vectors:
$$\text{Cosine Distance} = 1 - \frac{A \cdot B}{\|A\| \|B\|}$$
Because OpenAI embeddings are normalized to unit length, cosine similarity directly measures semantic relatedness regardless of chunk text length.

---

### 2.3 OpenAI Models

#### 1. Embedding Model: `text-embedding-3-small`
- **Dimensions**: 1536 float values per text chunk.
- **Context Window**: 8191 tokens.
- **Performance**: High semantic retrieval accuracy at an order of magnitude lower cost than older models (`text-embedding-ada-002`).

#### 2. Chat Model: `gpt-4o-mini` / `gpt-4o`
- Optimized for reasoning, summarization, and extracting insights from provided context.
- High token-generation throughput suitable for interactive, low-latency streaming applications.

---

### 2.4 Document Parsing with Apache Tika & PDFBox

- **PDF Documents**: Parsed page-by-page using Spring AI's `PagePdfDocumentReader` (built on Apache PDFBox). This attaches exact page numbers (`pageNumber: 1`, `pageNumber: 2`) to chunks, enabling accurate citation displays in the frontend.
- **Office / Text Documents**: Word `.docx`, `.xlsx`, `.csv`, `.md`, `.txt`, and `.html` are parsed via `TikaDocumentReader`, extracting clear text and stripping unneeded markup.

---

### 2.5 Text Chunking Strategy

Chunking determines how documents are segmented for embedding:
- **Chunk Size**: `600 tokens` (~450-500 words). Large enough to contain meaningful semantic context, small enough to isolate specific facts.
- **Chunk Overlap**: `100 tokens` (~75-80 words). Ensures concepts spanning chunk boundaries are not split and lost during semantic search.
- **TokenTextSplitter**: Counts tokens rather than raw character counts, ensuring chunks never exceed the embedding model's limits.
