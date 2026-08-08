import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DocumentSidebar from './components/DocumentSidebar';
import ChatArea from './components/ChatArea';
import SearchModal from './components/SearchModal';
import DocumentDetailsModal from './components/DocumentDetailsModal';
import Toast from './components/Toast';
import { api } from './services/api';

export default function App() {
  // Theme state with localStorage persistence
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Master State
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [inspectDoc, setInspectDoc] = useState(null);
  const [streamingEnabled, setStreamingEnabled] = useState(true);
  const [conversationId, setConversationId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (toastObj) => {
    setToast(toastObj);
    setTimeout(() => setToast(null), 3500);
  };

  // Sync dark mode class with <html> element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Global Keyboard Shortcuts (Cmd/Ctrl + K for Search)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setInspectDoc(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load documents on initial mount
  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const data = await api.getDocuments();
      setDocuments(data);
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  };

  const handleUploadFile = async (file) => {
    setIsUploading(true);
    try {
      await api.uploadDocument(file);
      await loadDocuments();
      showToast({ type: 'success', message: `Indexed "${file.name}" successfully` });
    } catch (err) {
      showToast({ type: 'error', message: `Upload failed: ${err.message}` });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDoc = async (id) => {
    try {
      await api.deleteDocument(id);
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
      }
      await loadDocuments();
      showToast({ type: 'info', message: 'Document and vectors deleted' });
    } catch (err) {
      showToast({ type: 'error', message: `Delete failed: ${err.message}` });
    }
  };

  const handleSelectDoc = (doc) => {
    setSelectedDoc(doc);
    setSidebarOpen(false);
  };

  const handleSendMessage = async (questionText) => {
    if (!questionText.trim() || isLoading) return;

    // 1. Append user message
    const userMsg = { role: 'user', content: questionText };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    if (streamingEnabled) {
      // 2a. Streaming Token Mode
      const assistantMsgIndex = messages.length + 1;
      let accumulatedAnswer = '';

      // Add initial empty assistant bubble
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '', citations: [], responseTimeMs: null },
      ]);

      try {
        await api.streamQuestion({
          question: questionText,
          documentId: selectedDoc ? selectedDoc.id : null,
          onChunk: (token) => {
            accumulatedAnswer += token;
            setMessages((prev) => {
              const updated = [...prev];
              if (updated[assistantMsgIndex]) {
                updated[assistantMsgIndex] = {
                  ...updated[assistantMsgIndex],
                  content: accumulatedAnswer,
                };
              }
              return updated;
            });
          },
          onComplete: () => {
            setIsLoading(false);
          },
          onError: (err) => {
            console.error('Stream error:', err);
            setMessages((prev) => {
              const updated = [...prev];
              if (updated[assistantMsgIndex]) {
                updated[assistantMsgIndex] = {
                  ...updated[assistantMsgIndex],
                  content: accumulatedAnswer || 'Sorry, an error occurred while streaming the answer.',
                };
              }
              return updated;
            });
            setIsLoading(false);
          },
        });
      } catch (err) {
        console.error('Stream failed:', err);
        setIsLoading(false);
      }
    } else {
      // 2b. Synchronous Batch Mode (with full citations metadata)
      try {
        const response = await api.askQuestion({
          question: questionText,
          documentId: selectedDoc ? selectedDoc.id : null,
          conversationId,
        });

        if (response.conversationId) {
          setConversationId(response.conversationId);
        }

        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: response.answer,
            citations: response.citations || [],
            responseTimeMs: response.responseTimeMs,
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `⚠️ Failed to get answer: ${err.message}`,
            citations: [],
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    showToast({ type: 'info', message: 'Conversation cleared' });
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Top Navbar */}
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        selectedDoc={selectedDoc}
        onOpenSearch={() => setSearchModalOpen(true)}
        documentsCount={documents.length}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Document Sidebar */}
        <DocumentSidebar
          documents={documents}
          selectedDocId={selectedDoc ? selectedDoc.id : null}
          onSelectDoc={handleSelectDoc}
          onUploadFile={handleUploadFile}
          onDeleteDoc={handleDeleteDoc}
          onInspectDoc={(doc) => setInspectDoc(doc)}
          isUploading={isUploading}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Chat / Q&A Area */}
        <ChatArea
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          selectedDoc={selectedDoc}
          onClearChat={handleClearChat}
          streamingEnabled={streamingEnabled}
          setStreamingEnabled={setStreamingEnabled}
          onShowToast={showToast}
        />
      </div>

      {/* Semantic Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        selectedDocId={selectedDoc ? selectedDoc.id : null}
      />

      {/* Document Details & Chunks Inspector Modal */}
      <DocumentDetailsModal
        doc={inspectDoc}
        isOpen={!!inspectDoc}
        onClose={() => setInspectDoc(null)}
        onSelectAndChat={(doc) => {
          setSelectedDoc(doc);
          showToast({ type: 'info', message: `Scoped chat to "${doc.fileName}"` });
        }}
        onDelete={handleDeleteDoc}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
