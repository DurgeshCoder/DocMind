# 🧠 DocMind — Enterprise RAG & AI Document Assistant

[![Java](https://img.shields.io/badge/Java-21%2B-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring AI](https://img.shields.io/badge/Spring_AI-1.0.0--M6-6DB33F?style=for-the-badge&logo=spring&logoColor=white)](https://spring.io/projects/spring-ai)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-pgvector-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://github.com/pgvector/pgvector)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?style=for-the-badge&logo=openai&logoColor=white)](https://platform.openai.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

**DocMind** is a full-stack, production-ready **Retrieval-Augmented Generation (RAG)** platform built to chat with, analyze, and extract deep insights from your private documents. Powered by **Spring Boot 3**, **Spring AI**, **pgvector (HNSW Indexing)**, **OpenAI**, and a modern **React + Tailwind CSS** interface.

---

## 📸 Screenshots

| Modern Conversational UI | Document Management & Citations |
| :---: | :---: |
| ![Chat Interface](screenshots/Screenshot%202026-08-08%20at%205.21.41%E2%80%AFPM.png) | ![Citations & Scoping](screenshots/Screenshot%202026-08-08%20at%205.22.02%E2%80%AFPM.png) |

| Vector Similarity Explorer | Real-time Streaming & Sources |
| :---: | :---: |
| ![Semantic Search](screenshots/Screenshot%202026-08-08%20at%205.22.12%E2%80%AFPM.png) | ![Streaming UI](screenshots/Screenshot%202026-08-08%20at%205.22.23%E2%80%AFPM.png) |

---

## ✨ Key Features

### 📄 Universal Document Ingestion & Parsing
- **Multi-Format Ingestion**: Supports `.pdf`, `.docx`, `.txt`, `.md`, `.csv`, and `.html`.
- **Page-Level PDF Extraction**: Utilizes Spring AI `PagePdfDocumentReader` with page metadata retention.
- **Universal Parsing**: Integrated with Apache Tika (`TikaDocumentReader`) for structured text parsing.
- **Smart Chunking**: Configurable `TokenTextSplitter` (600 tokens chunk size, 100 tokens overlap) with metadata enrichment (`documentId`, `fileName`, `chunkIndex`, `pageNumber`).

### ⚡ Vector Search & Storage (`pgvector`)
- **HNSW Indexing**: High-speed, scalable cosine similarity retrieval directly inside PostgreSQL.
- **Dimensional Embeddings**: Powered by OpenAI `text-embedding-3-small` (1536 dimensions).
- **Cascade Purging**: Deleting a document automatically cleans up metadata and all vector embeddings from PostgreSQL.

### 🧠 Grounded RAG & Conversational Q&A
- **Strict Grounding**: Prompt engineering that prevents hallucinations by constraining answers to retrieved context.
- **Precise Citations**: Responses include file names, page numbers, text snippets, and cosine similarity scores.
- **Scoped Question Answering**: Query across **all indexed documents** or restrict context to a **specific document**.
- **Real-Time Token Streaming**: Low-latency SSE (Server-Sent Events) streaming for real-time response generation.
- **Raw Similarity Explorer**: Inspect semantic vector matches directly without making LLM completion calls.

### 💻 Modern Frontend Experience
- **Sleek UI/UX**: Built with React, Vite, and Tailwind CSS.
- **Dark & Light Mode**: Smooth theme toggling with persistent preferences.
- **Drag-and-Drop Uploader**: Real-time upload progress with indexing status indicators (`INDEXED`, `PROCESSING`, `FAILED`).
- **Markdown & Code Highlighting**: Rich rendering of tables, numbered lists, and syntax-highlighted code.
- **Interactive Citations Drawer**: Expandable source citations for verification.

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Ingestion["📥 Document Ingestion Pipeline"]
        A[Upload PDF / DOCX / TXT / CSV / MD] --> B[Spring Boot REST API]
        B --> C[PagePdfDocumentReader / TikaDocumentReader]
        C --> D[TokenTextSplitter]
        D --> E[OpenAI Embedding text-embedding-3-small]
        E --> F[(PostgreSQL + pgvector)]
    end

    subgraph Query["🔍 RAG Query Pipeline"]
        G[User Prompt / Question] --> H[React Frontend UI]
        H -->|REST / SSE Stream| I[Spring Boot Backend]
        I --> J[Embed Query Vector]
        J --> K[(pgvector HNSW Cosine Search)]
        K --> L[Retrieve Top-K Context + Metadata]
        L --> M[Augmented Prompt + OpenAI GPT-4o-mini]
        M --> N[Stream / Return Answer with Citations]
        N --> H
    end
```

---

## 📂 Project Structure

```text
ask-your-documents/
├── backend/                        # Spring Boot 3 + Spring AI Backend
│   ├── docker-compose.yml          # PostgreSQL 16 + pgvector container
│   ├── init.sql                    # DB initialization (vector & uuid extensions)
│   ├── pom.xml                     # Maven dependencies (Spring AI, Tika, pgvector, etc.)
│   ├── docs/                       # Technical & Architectural Documentation
│   │   ├── API_DOCUMENTATION.md    # Full REST API Reference
│   │   ├── ARCHITECTURE.md         # System Architecture & Design
│   │   ├── FEATURES.md             # Feature Specifications
│   │   ├── SETUP_AND_DEPLOYMENT.md # Setup & Production Guide
│   │   └── TECH_STACK.md           # Technology Deep Dive
│   └── src/
│       ├── main/
│       │   ├── java/com/rag/docmind/
│       │   │   ├── config/         # Spring AI, Swagger, CORS, Async Config
│       │   │   ├── controller/     # Document, Chat, Search Controllers
│       │   │   ├── dto/            # Request & Response Data Objects
│       │   │   ├── entity/         # JPA Entities (DocumentEntity)
│       │   │   ├── exception/      # Global Exception Handler (RFC 7807)
│       │   │   ├── repository/     # Spring Data JPA Repositories
│       │   │   └── service/        # Document, Ingestion, RAG, & Search Services
│       │   └── resources/
│       │       └── application.yaml # Database, OpenAI, & Vector Store Config
│       └── test/                   # Unit & Integration Tests
│
├── frontend/                       # React 18 + Tailwind CSS + Vite Frontend
│   ├── package.json                # Frontend dependencies
│   ├── vite.config.js              # Vite configuration & backend proxy (/api)
│   ├── tailwind.config.js          # Tailwind CSS styling config
│   └── src/
│       ├── components/             # Sidebar, ChatArea, Citations, Modals, Uploader
│       ├── services/               # API service & SSE Stream client
│       ├── types/                  # TypeScript / JSDoc Type definitions
│       ├── App.jsx                 # Main Application Layout
│       └── main.jsx                # React DOM root entry
│
└── screenshots/                    # Application UI Screenshots
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
| :--- | :--- |
| **Java 21** | Primary Programming Language |
| **Spring Boot 3.3.0** | Core Application Framework |
| **Spring AI (1.0.0-M6)** | AI Abstractions (ChatClient, VectorStore, Document Readers) |
| **PostgreSQL 16 + pgvector** | Relational Database & Vector Store with HNSW Indexing |
| **OpenAI API** | `gpt-4o-mini` (Chat LLM) & `text-embedding-3-small` (1536-dim embeddings) |
| **Apache Tika & PDFBox** | Universal Document Parsing (PDF, DOCX, CSV, HTML, TXT, MD) |
| **Springdoc OpenAPI (Swagger)** | Interactive API Documentation |
| **Docker & Docker Compose** | Containerized Vector Database |

### Frontend
| Technology | Purpose |
| :--- | :--- |
| **React 18** | Frontend View Library |
| **Vite 5** | High-performance build tool & development server |
| **Tailwind CSS v3** | Utility-first responsive styling & themes |
| **Lucide React** | Modern, clean UI icon set |
| **React Markdown** | Rendering formatted LLM answers, tables, and code |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
Ensure you have the following installed:
- **Java 21+** (JDK)
- **Node.js 18+** & `npm`
- **Docker & Docker Compose**
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

---

### 2. Start the Vector Database
Open a terminal in the `backend` directory and start PostgreSQL with `pgvector`:

```bash
cd backend
docker compose up -d
```

> **Database Details**: Runs on port `5433` (mapped from container `5432`). Database: `ask_your_docs_db`, User: `postgres`, Password: `password`.

---

### 3. Run the Backend (Spring Boot)

1. Set your OpenAI API key:
   ```bash
   export OPENAI_API_KEY="sk-your-openai-api-key"
   ```

2. *(Optional)* Customize database or model settings:
   ```bash
   export DB_HOST="localhost"
   export DB_PORT="5433"
   export DB_NAME="ask_your_docs_db"
   export DB_USER="postgres"
   export DB_PASSWORD="password"
   export OPENAI_CHAT_MODEL="gpt-4o-mini"
   export OPENAI_EMBEDDING_MODEL="text-embedding-3-small"
   ```

3. Build and launch the Spring Boot service:
   ```bash
   ./mvnw clean spring-boot:run
   ```

The backend starts at **`http://localhost:8080`**.  
Interactive Swagger UI is accessible at **`http://localhost:8080/swagger-ui.html`**.

---

### 4. Run the Frontend (React + Vite)

Open a new terminal in the `frontend` directory:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at **`http://localhost:3000`** with automatic proxying to `http://localhost:8080`.

---

## 📡 Key REST Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/documents/upload` | Upload and vectorize a single document |
| `POST` | `/api/v1/documents/upload-multiple` | Batch upload multiple documents |
| `GET` | `/api/v1/documents` | List all documents with indexing status |
| `GET` | `/api/v1/documents/{id}` | Get metadata of a specific document |
| `DELETE`| `/api/v1/documents/{id}` | Delete document and purge vector embeddings |
| `POST` | `/api/v1/chat/query` | Ask a question with RAG context & citations |
| `POST` | `/api/v1/chat/stream` | Stream real-time tokens over SSE |
| `POST` | `/api/v1/search/similarity` | Raw semantic similarity vector search |

---

## ⚙️ Configuration Reference

### Backend (`application.yaml` / Environment Variables)

| Property / Env Var | Default | Description |
| :--- | :--- | :--- |
| `OPENAI_API_KEY` | *(Required)* | OpenAI API Authentication Key |
| `OPENAI_CHAT_MODEL` | `gpt-4o-mini` | OpenAI Chat model for generation |
| `OPENAI_EMBEDDING_MODEL`| `text-embedding-3-small` | OpenAI Embedding model (1536 dims) |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5433` | PostgreSQL port |
| `DB_NAME` | `ask_your_docs_db` | PostgreSQL database name |
| `app.rag.chunk-size` | `600` | Token chunk size for splitting |
| `app.rag.chunk-overlap` | `100` | Token overlap between chunks |
| `app.rag.top-k` | `5` | Default number of vector chunks retrieved |

---

## 📚 Further Documentation

For in-depth guides, check the `backend/docs` folder:
- [System Architecture](backend/docs/ARCHITECTURE.md)
- [API Documentation](backend/docs/API_DOCUMENTATION.md)
- [Feature Details](backend/docs/FEATURES.md)
- [Setup & Deployment](backend/docs/SETUP_AND_DEPLOYMENT.md)
- [Tech Stack Overview](backend/docs/TECH_STACK.md)
- [Topics Mastered](backend/docs/TOPICS_MASTERED.md)

---

## 🤝 Contributing
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
