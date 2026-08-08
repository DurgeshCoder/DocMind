import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw, 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Copy, 
  Check, 
  FileText,
  FileQuestion,
  Download,
  Terminal,
  Zap
} from 'lucide-react';

export default function ChatArea({
  messages,
  onSendMessage,
  isLoading,
  selectedDoc,
  onClearChat,
  streamingEnabled,
  setStreamingEnabled,
  onShowToast
}) {
  const [input, setInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [expandedCitations, setExpandedCitations] = useState({});
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const starterPrompts = [
    { title: "📄 Summarize Key Points", prompt: "Summarize the key points and executive highlights of this document." },
    { title: "❓ Interview / Q&A Insights", prompt: "What are the most critical questions and answers covered in this text?" },
    { title: "📝 Action Items & Deadlines", prompt: "List all actionable takeaways, deadlines, and responsibilities mentioned." },
    { title: "🔍 Technical Concepts", prompt: "Explain the main technical concepts and architecture described in this document." }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    if (onShowToast) onShowToast({ type: 'success', message: 'Copied to clipboard' });
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const toggleCitation = (messageIndex) => {
    setExpandedCitations(prev => ({
      ...prev,
      [messageIndex]: !prev[messageIndex]
    }));
  };

  const exportConversation = () => {
    if (messages.length === 0) return;
    const markdownContent = messages.map(m => `### ${m.role === 'user' ? '👤 User' : '🤖 Assistant'}\n\n${m.content}\n\n---\n`).join('\n');
    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    if (onShowToast) onShowToast({ type: 'success', message: 'Chat exported as Markdown' });
  };

  // Custom Markdown components for code blocks
  const MarkdownComponents = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const codeString = String(children).replace(/\n$/, '');

      if (!inline && match) {
        return (
          <div className="relative my-3 rounded-xl overflow-hidden border border-slate-700/60 bg-slate-950 font-mono text-xs shadow-md">
            <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px]">
              <span className="font-semibold text-brand-400 uppercase tracking-wider">{match[1]}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(codeString);
                  if (onShowToast) onShowToast({ type: 'success', message: 'Code copied' });
                }}
                className="flex items-center gap-1 hover:text-slate-200 transition-colors"
                title="Copy code"
              >
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </button>
            </div>
            <pre className="p-3.5 overflow-x-auto text-slate-100 leading-relaxed">
              <code>{children}</code>
            </pre>
          </div>
        );
      }
      return (
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-brand-600 dark:text-brand-400 font-mono text-xs" {...props}>
          {children}
        </code>
      );
    }
  };

  const getScoreBadge = (score) => {
    if (!score) return null;
    const pct = (score * 100).toFixed(0);
    if (score >= 0.75) {
      return <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800">{pct}% match</span>;
    } else if (score >= 0.50) {
      return <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-800">{pct}% match</span>;
    }
    return <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">{pct}% match</span>;
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/70 dark:bg-slate-950 transition-colors">
      {/* Subheader Toolbar */}
      <div className="px-4 sm:px-6 py-2.5 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-slate-400 font-medium">Context:</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
            {selectedDoc ? selectedDoc.fileName : 'All Uploaded Documents'}
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Stream Toggle Switch */}
          <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={streamingEnabled}
              onChange={(e) => setStreamingEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-7 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-slate-600 peer-checked:bg-brand-600 relative"></div>
            <span className="text-[11px] font-medium hidden sm:inline">Stream Tokens</span>
          </label>

          {messages.length > 0 && (
            <>
              <button
                onClick={exportConversation}
                className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium transition-colors"
                title="Export as Markdown"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export</span>
              </button>

              <button
                onClick={onClearChat}
                className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 font-medium transition-colors"
                title="Clear conversation"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.length === 0 ? (
          /* Empty / Welcome State */
          <div className="max-w-2xl mx-auto py-8 sm:py-12 text-center animate-in fade-in-50 duration-300">
            <div className="relative inline-block mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-blue-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-brand-500/25">
                <Sparkles className="w-7 h-7" />
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              DocMind AI Document Assistant
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
              Upload PDF reports, Word files, or notes and chat naturally with grounded facts, source citations, and page numbers.
            </p>

            {/* Quick Starter Prompts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-xl mx-auto">
              {starterPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInput(item.prompt);
                    onSendMessage(item.prompt);
                  }}
                  className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-brand-500/80 dark:hover:border-brand-500/80 hover:shadow-md text-xs font-semibold text-slate-800 dark:text-slate-200 transition-all text-left group shadow-xs"
                >
                  <p className="font-bold text-brand-600 dark:text-brand-400 mb-1 group-hover:translate-x-0.5 transition-transform flex items-center gap-1.5">
                    <span>{item.title}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
                    {item.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation Messages */
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 max-w-3xl mx-auto ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in-50 duration-200`}
            >
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm shadow-brand-500/20">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[90%] sm:max-w-[85%]`}>
                {/* Message Bubble */}
                <div
                  className={`
                    p-4 sm:p-5 rounded-2xl text-sm leading-relaxed
                    ${msg.role === 'user'
                      ? 'bg-brand-600 text-white rounded-tr-xs shadow-md shadow-brand-600/10 font-medium'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-tl-xs border border-slate-200/90 dark:border-slate-800 shadow-sm'}
                  `}
                >
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <div className="prose dark:prose-invert max-w-none text-sm">
                      <ReactMarkdown components={MarkdownComponents}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}

                  {/* Actions & Citations Footer for AI response */}
                  {msg.role === 'assistant' && (
                    <div className="flex items-center justify-between gap-4 mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
                      <div className="flex items-center gap-3">
                        {msg.responseTimeMs && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {(msg.responseTimeMs / 1000).toFixed(2)}s
                          </span>
                        )}
                        {msg.citations && msg.citations.length > 0 && (
                          <button
                            onClick={() => toggleCitation(index)}
                            className="flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>{msg.citations.length} {msg.citations.length === 1 ? 'Source Citation' : 'Source Citations'}</span>
                            {expandedCitations[index] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => copyToClipboard(msg.content, index)}
                        className="p-1 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                        title="Copy answer"
                      >
                        {copiedIndex === index ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  )}
                </div>

                {/* Citations Drawer (Collapsible) */}
                {msg.citations && msg.citations.length > 0 && expandedCitations[index] && (
                  <div className="w-full mt-2.5 space-y-2.5 animate-in fade-in-50 duration-200">
                    <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1">
                      Referenced Document Sources ({msg.citations.length})
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.citations.map((cite, cIdx) => (
                        <div
                          key={cIdx}
                          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-xs"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 truncate">
                              <BookOpen className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                              <span className="truncate">{cite.fileName || 'Document'}</span>
                              {cite.pageNumber && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                                  Page {cite.pageNumber}
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400">
                                Chunk #{cite.chunkIndex ?? cIdx}
                              </span>
                            </div>
                            {getScoreBadge(cite.similarityScore)}
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 text-[11px] italic bg-slate-50 dark:bg-slate-950/70 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 font-mono leading-relaxed">
                            "{cite.snippet}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {/* Loading / Typing Animation */}
        {isLoading && (
          <div className="flex gap-3 max-w-3xl mx-auto animate-in fade-in-50 duration-200">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 rounded-full bg-brand-500 animate-bounce"></div>
              </div>
              <span className="text-xs text-slate-400 ml-1.5 font-medium">Generating answer...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 sm:p-5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative">
          <div className="relative flex items-end rounded-2xl border border-slate-300/80 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-500/15 transition-all p-2 shadow-xs">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleTextareaInput}
              onKeyDown={handleKeyDown}
              placeholder={selectedDoc ? `Ask about "${selectedDoc.fileName}"...` : "Ask a question across all documents..."}
              rows={1}
              className="w-full resize-none bg-transparent px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none max-h-40"
              disabled={isLoading}
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`
                p-2.5 rounded-xl flex items-center justify-center transition-all flex-shrink-0
                ${input.trim() && !isLoading
                  ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-600/20 active:scale-95'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'}
              `}
              title="Send question (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 mt-2 select-none">
            <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Shift+Enter</kbd> for newline</span>
            <span className="flex items-center gap-1 font-medium text-brand-600 dark:text-brand-400">
              <Zap className="w-3 h-3" /> Grounded RAG
            </span>
          </div>
        </form>
      </div>
    </main>
  );
}
