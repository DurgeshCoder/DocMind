# 📚 Ask Your Documents — Project Documentation

Welcome to the comprehensive technical documentation for the **Ask Your Documents** backend application. This project is a production-grade Retrieval-Augmented Generation (RAG) system built with **Spring Boot 3.3**, **Spring AI (1.0.0-M6)**, **PostgreSQL (`pgvector`)**, and **OpenAI**.

---

## 📑 Documentation Sitemap

| Document | Description |
|---|---|
| [**1. Topics Mastered & Learning Outcomes**](file:///Users/durgesh_mac/Desktop/playground/boot/ask-your-documents/backend/docs/TOPICS_MASTERED.md) | Exhaustive breakdown of AI/LLM engineering, Spring AI, pgvector, HNSW algorithms, and reactive streams mastered in this project. |
| [**2. System Architecture**](file:///Users/durgesh_mac/Desktop/playground/boot/ask-your-documents/backend/docs/ARCHITECTURE.md) | High-level and component diagrams, ingestion flow, RAG pipeline, pgvector storage layout, and design principles. |
| [**3. Technology Stack & Concepts**](file:///Users/durgesh_mac/Desktop/playground/boot/ask-your-documents/backend/docs/TECH_STACK.md) | In-depth breakdown of Spring Boot 3, Spring AI, PostgreSQL pgvector, OpenAI models, Apache Tika, and HNSW indexing. |
| [**4. Features & Capabilities**](file:///Users/durgesh_mac/Desktop/playground/boot/ask-your-documents/backend/docs/FEATURES.md) | Detailed walkthrough of multi-format parsing, token chunking, semantic search, grounded Q&A, citations, and SSE streaming. |
| [**5. REST API Reference**](file:///Users/durgesh_mac/Desktop/playground/boot/ask-your-documents/backend/docs/API_DOCUMENTATION.md) | Full endpoint specifications, request/response payloads, status codes, and cURL command examples. |
| [**6. Setup, Configuration & Deployment**](file:///Users/durgesh_mac/Desktop/playground/boot/ask-your-documents/backend/docs/SETUP_AND_DEPLOYMENT.md) | Prerequisites, Docker Compose setup, environment variable reference, tuning guide, and troubleshooting. |

---

## 🌟 Executive Summary

**Ask Your Documents** allows users to upload unstructured files (PDF, DOCX, TXT, Markdown, CSV) and engage in accurate, natural-language Q&A grounded strictly in the uploaded files. 

### Key Highlights
- ⚡ **Hybrid Conversational RAG**: Answers document questions with high precision and handles general chit-chat naturally.
- 🎯 **Source Citations**: Returns exact document names, chunk indexes, page numbers, and similarity scores with every answer.
- 🌊 **Real-Time Streaming**: Delivers instant token streaming over Server-Sent Events (SSE).
- 🗄️ **Unified PostgreSQL Storage**: Handles both relational document metadata and high-dimensional vector embeddings in a single database via `pgvector` HNSW indexes.
- 🧩 **Multi-Document Support**: Query across all uploaded documents or scope questions to a specific document.
