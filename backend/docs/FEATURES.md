# ✨ Features & Capabilities

This document details every feature and operational capability implemented in the **Ask Your Documents** backend.

---

## 1. Feature Matrix

| Feature | Description | Supported / Implemented |
|---|---|:---:|
| **PDF Ingestion with Page Tracking** | Page-by-page text extraction with page numbers attached to metadata. | ✅ |
| **Multi-Format Document Parsing** | Support for `.docx`, `.doc`, `.txt`, `.md`, `.csv`, `.html` via Apache Tika. | ✅ |
| **Token-Aware Chunking** | Splits text using `TokenTextSplitter` with configurable token size and overlap. | ✅ |
| **pgvector HNSW Indexing** | Stores 1536-dimensional embeddings with cosine distance HNSW graph index. | ✅ |
| **Document-Scoped Q&A** | Query against a specific document ID or across the entire document corpus. | ✅ |
| **Source Citations & Attribution** | Returns file name, page number, chunk index, snippet, and similarity score. | ✅ |
| **Real-Time Token Streaming (SSE)** | Streams tokens over HTTP Server-Sent Events for conversational UIs. | ✅ |
| **Semantic Similarity Search** | Standalone semantic search endpoint returning matched chunks and scores. | ✅ |
| **Document Lifecycle Tracking** | Tracks statuses: `UPLOADING` ➔ `PROCESSING` ➔ `INDEXED` / `FAILED`. | ✅ |
| **Cascade Vector Purge** | Deleting a document automatically removes its embeddings from pgvector. | ✅ |
| **Global Error Handling** | Structured error responses for 404, 422, 413, and 400 validation failures. | ✅ |
| **Interactive Swagger UI** | Full API testing sandbox available at `/swagger-ui.html`. | ✅ |

---

## 2. In-Depth Feature Breakdown

### 2.1 Multi-Format Document Ingestion
The system can ingest documents via `POST /api/v1/documents/upload` or batch uploads via `POST /api/v1/documents/upload-multiple`.
- **Automatic Content-Type Detection**: Inspects file headers and file extensions to route PDFs to `PagePdfDocumentReader` and text/office documents to `TikaDocumentReader`.
- **File Validation**: Enforces maximum upload limits (up to 25MB per file, 50MB per request) and handles corrupt or unscannable files gracefully.

### 2.2 Intelligent Chunking & Metadata Enrichment
- Each parsed document is segmented into overlapping token chunks (`chunkSize: 600`, `chunkOverlap: 100`).
- Every chunk is stamped with essential metadata:
  ```json
  {
    "documentId": "48b6bbbe-7977-4c31-97b7-658b99066606",
    "fileName": "Financial_Report_Q3.pdf",
    "contentType": "application/pdf",
    "chunkIndex": 2,
    "pageNumber": 5
  }
  ```

### 2.3 Grounded RAG Q&A Engine
The RAG pipeline prevents model hallucinations by grounding the system prompt:
1. Embeds the user question using OpenAI `text-embedding-3-small`.
2. Queries the `vector_store` for Top-K chunks with similarity above the configured threshold (`0.65`).
3. Passes the retrieved snippets as context to `gpt-4o-mini` with strict system instructions:
   > *"Answer the user's questions strictly using the provided context from their uploaded documents. If the answer cannot be found in the provided context, inform the user that the documents do not contain the answer. Do NOT hallucinate."*
4. Measures total round-trip response time (`responseTimeMs`) and formats citations.

### 2.4 Document Scoping & Filtering
- **Global Search**: By default, questions query across all indexed documents in the database.
- **Scoped Search**: By providing `documentId: "uuid"` in the request payload, vector similarity search applies a metadata filter (`FilterExpressionBuilder.eq("documentId", docId)`), isolating context strictly to that single document.

### 2.5 Real-Time Token Streaming (Server-Sent Events)
- Endpoint: `POST /api/v1/chat/stream` with `Accept: text/event-stream`.
- Utilizes Spring Web Reactive Streams (`Flux<String>`) to transmit generated tokens chunk-by-chunk directly to the client as OpenAI generates them, providing instant feedback for typing animations.

### 2.6 Semantic Similarity Search
- Endpoint: `POST /api/v1/search/similarity`.
- Returns raw vector search results without passing them through the LLM. Useful for building search engines, document comparison tools, or inspecting chunk matches.

### 2.7 Document Management & Cascade Purge
- `GET /api/v1/documents`: List all uploaded files with pagination/ordering by creation date.
- `GET /api/v1/documents/{id}`: Inspect metadata and chunk counts for a specific file.
- `DELETE /api/v1/documents/{id}`: Performs transactional cleanup removing the relational metadata record and executing `DELETE FROM vector_store WHERE metadata->>'documentId' = ?` to prevent orphaned vectors.

### 2.8 Global Exception Handling
All errors are normalized into consistent JSON responses (`ApiResponse<T>`):
- `404 Not Found`: Missing document IDs (`ResourceNotFoundException`).
- `422 Unprocessable Entity`: Corrupted or empty files (`DocumentProcessingException`).
- `413 Payload Too Large`: Files exceeding the 25MB upload limit (`MaxUploadSizeExceededException`).
- `400 Bad Request`: Validation errors on required request fields (`MethodArgumentNotValidException`).
