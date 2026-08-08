# 📡 REST API Reference

All API endpoints are prefixed with `/api/v1`. 

Interactive Swagger UI documentation is available at:
👉 **`http://localhost:8080/swagger-ui.html`**

---

## 1. Document Management Endpoints

### 1.1 Upload Single Document
Uploads and indexes a single document (`PDF`, `DOCX`, `TXT`, `MD`, `CSV`).

- **Method**: `POST`
- **URL**: `/api/v1/documents/upload`
- **Content-Type**: `multipart/form-data`
- **Form Data**:
  - `file`: `[binary]` (Required)

#### cURL Example:
```bash
curl -X POST http://localhost:8080/api/v1/documents/upload \
  -F "file=@/path/to/sample.pdf"
```

#### Response (`201 Created`):
```json
{
  "success": true,
  "message": "Document uploaded and indexed successfully",
  "data": {
    "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
    "fileName": "sample.pdf",
    "fileSize": 524288,
    "status": "INDEXED",
    "chunksCreated": 14,
    "message": "Document successfully processed and indexed."
  },
  "timestamp": "2026-08-08T15:30:00"
}
```

---

### 1.2 Upload Multiple Documents
Uploads and indexes multiple documents simultaneously.

- **Method**: `POST`
- **URL**: `/api/v1/documents/upload-multiple`
- **Content-Type**: `multipart/form-data`
- **Form Data**:
  - `files`: `[binary array]` (Required)

#### cURL Example:
```bash
curl -X POST http://localhost:8080/api/v1/documents/upload-multiple \
  -F "files=@file1.pdf" \
  -F "files=@file2.docx"
```

#### Response (`201 Created`):
```json
{
  "success": true,
  "message": "Documents uploaded and indexed successfully",
  "data": [
    {
      "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
      "fileName": "file1.pdf",
      "fileSize": 524288,
      "status": "INDEXED",
      "chunksCreated": 14,
      "message": "Document successfully processed and indexed."
    },
    {
      "documentId": "e305e94b-4654-473d-82d2-8b2b64d1f2b1",
      "fileName": "file2.docx",
      "fileSize": 128450,
      "status": "INDEXED",
      "chunksCreated": 6,
      "message": "Document successfully processed and indexed."
    }
  ],
  "timestamp": "2026-08-08T15:30:00"
}
```

---

### 1.3 List All Documents
Returns all uploaded documents ordered by upload date (most recent first).

- **Method**: `GET`
- **URL**: `/api/v1/documents`

#### cURL Example:
```bash
curl http://localhost:8080/api/v1/documents
```

#### Response (`200 OK`):
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
      "fileName": "sample.pdf",
      "contentType": "application/pdf",
      "fileSize": 524288,
      "totalPages": 6,
      "totalChunks": 14,
      "status": "INDEXED",
      "errorMessage": null,
      "createdAt": "2026-08-08T15:20:00",
      "updatedAt": "2026-08-08T15:20:05"
    }
  ],
  "timestamp": "2026-08-08T15:30:00"
}
```

---

### 1.4 Get Document By ID
- **Method**: `GET`
- **URL**: `/api/v1/documents/{id}`

#### cURL Example:
```bash
curl http://localhost:8080/api/v1/documents/8b51ef95-5853-4dc9-bd60-449e6f3dfef0
```

#### Response (`200 OK`):
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "id": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
    "fileName": "sample.pdf",
    "contentType": "application/pdf",
    "fileSize": 524288,
    "totalPages": 6,
    "totalChunks": 14,
    "status": "INDEXED",
    "errorMessage": null,
    "createdAt": "2026-08-08T15:20:00",
    "updatedAt": "2026-08-08T15:20:05"
  },
  "timestamp": "2026-08-08T15:30:00"
}
```

---

### 1.5 Delete Document
Deletes document metadata and automatically purges all corresponding vector embeddings from `vector_store`.

- **Method**: `DELETE`
- **URL**: `/api/v1/documents/{id}`

#### cURL Example:
```bash
curl -X DELETE http://localhost:8080/api/v1/documents/8b51ef95-5853-4dc9-bd60-449e6f3dfef0
```

#### Response (`200 OK`):
```json
{
  "success": true,
  "message": "Document and associated vectors deleted successfully",
  "data": null,
  "timestamp": "2026-08-08T15:30:00"
}
```

---

## 2. RAG & Chat Endpoints

### 2.1 Ask a Question (with Citations)
Performs retrieval-augmented generation to answer questions based on uploaded documents.

- **Method**: `POST`
- **URL**: `/api/v1/chat/query`
- **Content-Type**: `application/json`

#### Request Payload:
```json
{
  "question": "What is the policy on annual leave?",
  "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
  "topK": 4,
  "minSimilarity": 0.65,
  "conversationId": "optional-session-id"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `question` | `string` | **Yes** | The user question to answer. |
| `documentId` | `UUID` | No | Scope search strictly to this document. If omitted, searches all documents. |
| `topK` | `integer` | No | Number of context chunks to retrieve (defaults to 4). |
| `minSimilarity` | `double` | No | Minimum similarity threshold (defaults to 0.65). |
| `conversationId`| `string` | No | Conversation ID for session tracking. |

#### cURL Example:
```bash
curl -X POST http://localhost:8080/api/v1/chat/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is the policy on annual leave?"
  }'
```

#### Response (`200 OK`):
```json
{
  "success": true,
  "message": "Query answered successfully",
  "data": {
    "answer": "According to the employee handbook, employees are entitled to 20 days of paid annual leave per calendar year...",
    "conversationId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "citations": [
      {
        "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
        "fileName": "Employee_Handbook.pdf",
        "chunkIndex": 5,
        "pageNumber": 12,
        "snippet": "Section 3.1: Annual Leave. All full-time staff accrue 1.67 days of paid leave per month...",
        "similarityScore": 0.884,
        "metadata": {
          "fileName": "Employee_Handbook.pdf",
          "pageNumber": 12,
          "chunkIndex": 5
        }
      }
    ],
    "responseTimeMs": 1150
  },
  "timestamp": "2026-08-08T15:30:00"
}
```

---

### 2.2 Stream Question Answer (Server-Sent Events)
Streams tokens in real-time as they are generated by OpenAI.

- **Method**: `POST`
- **URL**: `/api/v1/chat/stream`
- **Accept**: `text/event-stream`
- **Content-Type**: `application/json`

#### Request Payload:
```json
{
  "question": "Summarize the technical requirements section."
}
```

#### cURL Example:
```bash
curl -N -X POST http://localhost:8080/api/v1/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"question": "Summarize the technical requirements section."}'
```

#### Streaming Output:
```
data: The
data:  technical
data:  requirements
data:  specify
data:  Java
data:  21
data:  and
data:  PostgreSQL.
```

---

### 2.3 Semantic Similarity Search
Performs vector similarity search directly without generating a conversational answer.

- **Method**: `POST`
- **URL**: `/api/v1/search/similarity`
- **Content-Type**: `application/json`

#### Request Payload:
```json
{
  "query": "system requirements and dependencies",
  "documentId": null,
  "topK": 3,
  "minSimilarity": 0.60
}
```

#### cURL Example:
```bash
curl -X POST http://localhost:8080/api/v1/search/similarity \
  -H "Content-Type: application/json" \
  -d '{
    "query": "system requirements and dependencies",
    "topK": 3
  }'
```

#### Response (`200 OK`):
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "query": "system requirements and dependencies",
    "totalMatches": 2,
    "matches": [
      {
        "documentId": "8b51ef95-5853-4dc9-bd60-449e6f3dfef0",
        "fileName": "System_Design.pdf",
        "chunkIndex": 1,
        "pageNumber": 2,
        "snippet": "The backend requires Java 21, Spring Boot 3, and PostgreSQL 16 with pgvector extension enabled...",
        "similarityScore": 0.912,
        "metadata": {
          "fileName": "System_Design.pdf",
          "pageNumber": 2
        }
      }
    ]
  },
  "timestamp": "2026-08-08T15:30:00"
}
```
