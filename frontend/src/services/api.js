const API_BASE = '/api/v1';

export const api = {
  // Fetch all documents
  async getDocuments() {
    const res = await fetch(`${API_BASE}/documents`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to fetch documents');
    }
    const json = await res.json();
    return json.data || [];
  },

  // Upload single document
  async uploadDocument(file) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/documents/upload`, {
      method: 'POST',
      body: formData,
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to upload document');
    }
    return json.data;
  },

  // Upload multiple documents
  async uploadMultipleDocuments(files) {
    const formData = new FormData();
    for (const file of files) {
      formData.append('files', file);
    }

    const res = await fetch(`${API_BASE}/documents/upload-multiple`, {
      method: 'POST',
      body: formData,
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to upload documents');
    }
    return json.data;
  },

  // Delete document
  async deleteDocument(id) {
    const res = await fetch(`${API_BASE}/documents/${id}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to delete document');
    }
    return json;
  },

  // Ask question (synchronous with citations)
  async askQuestion({ question, documentId, topK = 5, minSimilarity, conversationId }) {
    const res = await fetch(`${API_BASE}/chat/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question,
        documentId: documentId || null,
        topK,
        minSimilarity: minSimilarity || null,
        conversationId: conversationId || null,
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to generate answer');
    }
    return json.data;
  },

  // Stream question answer (Server-Sent Events)
  async streamQuestion({ question, documentId, onChunk, onComplete, onError }) {
    try {
      const res = await fetch(`${API_BASE}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({
          question,
          documentId: documentId || null,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data:')) {
            const token = line.slice(5);
            onChunk(token);
          }
        }
      }

      if (buffer.startsWith('data:')) {
        onChunk(buffer.slice(5));
      }

      if (onComplete) onComplete();
    } catch (err) {
      if (onError) onError(err);
      else throw err;
    }
  },

  // Semantic similarity search
  async searchSimilarity({ query, documentId, topK = 5 }) {
    const res = await fetch(`${API_BASE}/search/similarity`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        documentId: documentId || null,
        topK,
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || 'Failed to execute search');
    }
    return json.data;
  },
};
