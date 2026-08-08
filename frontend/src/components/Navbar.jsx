import React from 'react';
import { Sun, Moon, BookOpen, Search, FileText, ExternalLink, Sparkles, Command } from 'lucide-react';

export default function Navbar({ 
  darkMode, 
  setDarkMode, 
  selectedDoc, 
  onOpenSearch, 
  documentsCount,
  sidebarOpen,
  setSidebarOpen
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 transition-colors shadow-xs">
      {/* Left side: Brand logo and title */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Documents Sidebar"
        >
          <FileText className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-brand-500 to-blue-500 flex items-center justify-center text-white shadow-md shadow-brand-500/25">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base sm:text-lg bg-gradient-to-r from-brand-600 to-blue-500 bg-clip-text text-transparent tracking-tight">
                DocMind
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800/80">
                <Sparkles className="w-3 h-3 text-brand-500" /> AI RAG
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              Spring AI • PostgreSQL pgvector • OpenAI
            </p>
          </div>
        </div>
      </div>

      {/* Center: Target Scope Badge */}
      <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/90 dark:bg-slate-800/80 text-xs text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
        <span className="w-2 h-2 rounded-full bg-brand-500"></span>
        <span className="text-slate-500 dark:text-slate-400 font-medium">Scope:</span>
        <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[220px]">
          {selectedDoc ? selectedDoc.fileName : `All Documents (${documentsCount})`}
        </span>
      </div>

      {/* Right side: Actions & Theme toggle */}
      <div className="flex items-center gap-2">
        {/* Semantic Search Button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 transition-all shadow-xs group"
          title="Search vector chunks (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500 transition-colors" />
          <span className="hidden sm:inline">Search Chunks</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 bg-slate-200/60 dark:bg-slate-800 rounded border border-slate-300/60 dark:border-slate-700">
            <Command className="w-2.5 h-2.5" />K
          </kbd>
        </button>

        {/* Swagger UI link */}
        <a
          href="/swagger-ui.html"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
          title="Open Swagger REST API Docs"
        >
          <span>Swagger API</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </a>

        {/* Theme Toggle Button */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200/60 dark:border-slate-800/60"
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label="Toggle Theme"
        >
          {darkMode ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>
      </div>
    </header>
  );
}
