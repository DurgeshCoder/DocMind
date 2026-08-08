import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Trash2, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Database,
  Files,
  X,
  Info,
  Search,
  Sparkles
} from 'lucide-react';

export default function DocumentSidebar({
  documents,
  selectedDocId,
  onSelectDoc,
  onUploadFile,
  onDeleteDoc,
  onInspectDoc,
  isUploading,
  sidebarOpen,
  setSidebarOpen
}) {
  const [dragActive, setDragActive] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onUploadFile(e.target.files[0]);
      e.target.value = null; // reset input
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const filteredDocs = documents.filter((doc) =>
    doc.fileName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      <aside className={`
        fixed lg:static top-0 bottom-0 left-0 z-40
        w-80 sm:w-84 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800/80
        flex flex-col transition-transform duration-300 ease-in-out shadow-lg lg:shadow-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Knowledge Base
              </h2>
              <p className="text-[11px] text-slate-400">Indexed vector documents</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Dropzone */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`
              relative overflow-hidden border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all
              ${dragActive 
                ? 'border-brand-500 bg-brand-50/80 dark:bg-brand-950/40 scale-[0.99]' 
                : 'border-slate-300 dark:border-slate-700 hover:border-brand-500/80 dark:hover:border-brand-500/80 bg-slate-50/60 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-900'}
              ${isUploading ? 'opacity-70 cursor-not-allowed' : ''}
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.docx,.doc,.txt,.md,.csv"
              className="hidden"
              disabled={isUploading}
            />

            {isUploading ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full border-2 border-brand-500/30 border-t-brand-600 animate-spin" />
                  <Sparkles className="w-4 h-4 text-brand-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Vectorizing & Indexing...
                  </p>
                  <p className="text-[11px] text-slate-400">Embedding chunks in PostgreSQL</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-1.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-500/10 to-blue-500/10 dark:from-brand-500/20 dark:to-blue-500/20 flex items-center justify-center text-brand-600 dark:text-brand-400 border border-brand-200/50 dark:border-brand-800/50 shadow-xs">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <span className="text-brand-600 dark:text-brand-400">Upload document</span> or drag here
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    PDF, Word, Markdown, TXT, CSV (max 25MB)
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Global Scope Button */}
        <div className="px-3 pt-3">
          <button
            onClick={() => onSelectDoc(null)}
            className={`
              w-full flex items-center justify-between p-3 rounded-xl text-left text-xs font-semibold transition-all
              ${selectedDocId === null
                ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-900 dark:text-brand-100 border border-brand-200 dark:border-brand-800 shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'}
            `}
          >
            <div className="flex items-center gap-2.5">
              <div className={`p-1.5 rounded-lg ${selectedDocId === null ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                <Files className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="font-semibold">All Documents</p>
                <p className="text-[11px] text-slate-400 font-normal">Search across complete corpus</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {documents.length}
            </span>
          </button>
        </div>

        {/* Search Filter for Documents */}
        {documents.length > 3 && (
          <div className="px-3 pt-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter files..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        )}

        {/* Document List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="px-1 py-1 flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            <span>Documents ({filteredDocs.length})</span>
            <span>Status</span>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="py-10 text-center px-4">
              <FileText className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {searchFilter ? 'No matching documents' : 'No documents uploaded yet'}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Upload your files above to start querying.
              </p>
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const isSelected = selectedDocId === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => onSelectDoc(doc)}
                  className={`
                    group relative flex flex-col p-3 rounded-xl cursor-pointer transition-all border
                    ${isSelected
                      ? 'bg-brand-50/90 dark:bg-brand-950/70 border-brand-300 dark:border-brand-800 shadow-xs'
                      : 'bg-white/80 dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-slate-200/80 dark:border-slate-800/80'}
                  `}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5 flex-shrink-0">
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold truncate ${isSelected ? 'text-brand-950 dark:text-brand-100' : 'text-slate-900 dark:text-slate-100'}`}>
                          {doc.fileName}
                        </p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                          {formatFileSize(doc.fileSize)} {doc.totalPages ? `• ${doc.totalPages}p` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Info / Inspect button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectDoc(doc);
                        }}
                        className="p-1 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 rounded transition-colors"
                        title="Document Details & Chunks"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete "${doc.fileName}" and remove its vector embeddings?`)) {
                            onDeleteDoc(doc.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[11px]">
                    <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Layers className="w-3 h-3 text-slate-400" />
                      <span>{doc.totalChunks || 0} chunks</span>
                    </div>

                    {doc.status === 'INDEXED' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Indexed
                      </span>
                    ) : doc.status === 'FAILED' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                        <AlertCircle className="w-2.5 h-2.5" /> Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 animate-pulse">
                        <Loader2 className="w-2.5 h-2.5 animate-spin" /> Processing
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
