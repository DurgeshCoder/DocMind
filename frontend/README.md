# DocMind — Frontend UI (React + Tailwind CSS)

A clean, classic, and responsive React frontend for the **DocMind** RAG application, featuring dark/light mode, live streaming token generation, interactive drag-and-drop document upload, and vector similarity exploration.

---

## 🎨 Features

- **Classic & Modern UI**: Tailored with Tailwind CSS (v3), custom typography (Inter & JetBrains Mono), smooth dark and light themes.
- **Document Management Sidebar**:
  - Drag-and-drop upload zone for `PDF`, `DOCX`, `TXT`, `Markdown`, and `CSV` files.
  - Live indexing status indicators (`INDEXED`, `PROCESSING`, `FAILED`).
  - Document scoping selector (query across *All Documents* or isolate to a *Specific Document*).
  - Single-click delete with confirmation.
- **Conversational Q&A Area**:
  - Markdown-rendered AI responses with structured lists, tables, and code snippets.
  - Collapsible **Source Citations** drawer showing original snippet excerpts, page numbers, and cosine similarity matches.
  - Real-time **Token Streaming (SSE)** toggle.
  - Starter prompt suggestion cards.
  - Copy response to clipboard.
- **Semantic Vector Search Modal**:
  - Direct semantic search explorer to inspect raw chunk matches and cosine similarity percentages without invoking LLM completions.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Vite Dev Server
```bash
npm run dev
```

The frontend will run at:
👉 **`http://localhost:3000`** *(proxies `/api` to the Spring Boot backend at `http://localhost:8080`)*.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS v3 + PostCSS
- **Icons**: Lucide React
- **Markdown**: React Markdown
