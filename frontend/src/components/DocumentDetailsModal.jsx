import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  X, 
  Layers, 
  Calendar, 
  HardDrive, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Sparkles, 
  MessageSquare,
  Copy,
  Check
} from 'lucide-react';
import { api } from '../services/api';

export default function DocumentDetailsModal({
  doc,
  isOpen,
  onClose,
  onSelectAndChat,
  onDelete
}) {
  const [chunks, setChunks] = useState([]);
  const [loadingChunks, setLoadingChunks] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && doc) {
      loadDocumentChunks();
    }
  }, [isOpen, doc]);

  const loadDocumentChunks = async () => {
    setLoadingChunks(true);
    try {
      // Query sample chunks for this document
      const res = await api.searchSimilarity({
        query: '*',
        documentId: doc.id,
        topK: 6,
      });
      setChunks(res.matches || []);
    } catch (err) {
      console.warn('Could not load chunks:', err);
    } finally {
      setLoadingChunks(false);
    }
  };

  if (!isOpen || !doc) return null;

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const copyDocId = () => {
    navigator.clipboard.writeText(doc.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white truncate max-w-md">
                {doc.fileName}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={copyDocId}
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors font-mono"
                  title="Copy Document ID"
                >
                  <span>{doc.id.slice(0, 13)}...</span>
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                </button>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <CheckCircle2 className="w-2.5 h-2.5" /> {doc.status}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metadata Grid */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/50 dark:bg-slate-950/40 text-xs">
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <HardDrive className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">File Size</span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{formatFileSize(doc.fileSize)}</p>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">Vector Chunks</span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{doc.totalChunks || 0} Chunks</p>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <FileText className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">Total Pages</span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{doc.totalPages ? `${doc.totalPages} Pages` : '1 Document'}</p>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Calendar className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">Uploaded</span>
            </div>
            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
              {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Recent'}
            </p>
          </div>
        </div>

        {/* Document Chunks Preview */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider px-1">
            <span>Indexed Vector Chunks</span>
            <span>Sample Chunks</span>
          </div>

          {loadingChunks ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading vector chunks...
            </div>
          ) : chunks.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No chunk samples available.
            </div>
          ) : (
            chunks.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    Chunk #{item.chunkIndex ?? idx}
                  </span>
                  {item.pageNumber && <span>Page {item.pageNumber}</span>}
                </div>
                <p className="text-slate-700 dark:text-slate-300 font-mono text-[11px] line-clamp-4 leading-relaxed">
                  {item.snippet}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <button
            onClick={() => {
              if (confirm(`Delete "${doc.fileName}" and all associated embeddings?`)) {
                onDelete(doc.id);
                onClose();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Document</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onSelectAndChat(doc);
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-all shadow-sm shadow-brand-500/20"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat with Document</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
