import { useState, useRef, useEffect } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ChatMessage, ChatSectionContext } from "../types";
import { STARTER_PROMPTS } from "../data/content";
import { ArabicMessageContent } from "./ArabicMessageContent";

interface GeminiChatBoxProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sectionContext: ChatSectionContext;
  onSectionContextChange: (section: ChatSectionContext) => void;
  onSendMessage: (text: string, overrideSection?: ChatSectionContext) => void;
  onRetryLast: () => void;
  onDismissError: () => void;
  onClearChat: () => void;
  draftText: string;
  onDraftTextChange: (val: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

const CONTEXT_OPTIONS: Array<{ id: ChatSectionContext; label: string }> = [
  { id: "general", label: "استشارة عامة" },
  { id: "opportunities", label: "فرص الشباب" },
  { id: "projects", label: "أفكار المشروعات" },
  { id: "ai_learning", label: "تعلم الذكاء الاصطناعي" },
];

export function GeminiChatBox({
  messages,
  isLoading,
  error,
  sectionContext,
  onSectionContextChange,
  onSendMessage,
  onRetryLast,
  onDismissError,
  onClearChat,
  draftText,
  onDraftTextChange,
  inputRef,
}: GeminiChatBoxProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages.length, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const trimmed = draftText.trim();
      if (trimmed && !isLoading) {
        onSendMessage(trimmed);
      }
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard permission denial silently
    }
  };

  return (
    <section
      id="chat-box"
      aria-label="محادثة مساعد الشباب السوداني"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
    >
      {/* Top Chat Header */}
      <div className="px-4 py-3.5 sm:px-6 border-b border-slate-200/80 bg-slate-50/70 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-5 h-5 text-[#0D6E5B] shrink-0" aria-hidden="true" />
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate">
              اسأل مساعد الشباب السوداني
            </h2>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              disabled={isLoading}
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>محادثة جديدة</span>
            </button>
          )}
        </div>

        {/* Context Switcher Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="تحديد مجال المحادثة"
        >
          {CONTEXT_OPTIONS.map((option) => {
            const isActive = sectionContext === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSectionContextChange(option.id)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B] ${
                  isActive
                    ? "bg-[#0D6E5B] text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Truthfulness notice */}
        <div className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#0D6E5B] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            نميّز بوضوح بين المعلومات الموثقة من المصادر الرسمية والاقتراحات العامة، ولا نختلق منحاً أو مواعيد إغلاق غير مؤكدة.
          </span>
        </div>
      </div>

      {/* Conversation History Area */}
      <div className="px-4 py-4 sm:px-6 sm:py-5 max-h-[460px] overflow-y-auto space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="py-2 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              ابدأ بكتابة سؤالك أدناه، أو اختر أحد المواضيع الجاهزة لفتح محادثة متصلة تحفظ سياق حديثك:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {STARTER_PROMPTS.map((starter) => (
                <button
                  key={starter.id}
                  type="button"
                  onClick={() => onSendMessage(starter.prompt, starter.section)}
                  disabled={isLoading}
                  className="text-right min-h-[48px] p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/50 hover:border-emerald-700/30 transition-colors text-xs sm:text-sm font-medium text-slate-800 leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B]"
                >
                  {starter.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4" aria-live="polite">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-start" : "items-stretch"}`}
                >
                  <div
                    className={`max-w-full sm:max-w-[92%] rounded-2xl px-4 py-3 ${
                      isUser
                        ? "bg-[#0D6E5B] text-white self-start"
                        : "bg-slate-50 border border-slate-200/80 text-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <span
                        className={`text-[11px] font-medium ${
                          isUser ? "text-emerald-100" : "text-slate-500"
                        }`}
                      >
                        {isUser ? "أنت" : "مساعد الشباب السوداني"} ·{" "}
                        <span className="tabular-nums">{msg.createdAt}</span>
                      </span>

                      {!isUser && (
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          aria-label="نسخ الرد"
                          className="min-h-[32px] px-2 py-1 text-[11px] text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-200/60 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#0D6E5B]" aria-hidden="true" />
                              <span>تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {isUser ? (
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    ) : (
                      <>
                        <ArabicMessageContent text={msg.text} />

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-1.5">
                            <p className="text-xs font-semibold text-slate-700">
                              مصادر ومراجع للتحقق المباشر:
                            </p>
                            <ul className="space-y-1">
                              {msg.sources.map((src) => (
                                <li key={src.uri}>
                                  <a
                                    href={src.uri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs text-[#0D6E5B] hover:underline break-all"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>{src.title}</span>
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-sm"
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#0D6E5B] shrink-0" aria-hidden="true" />
            <span>جاري التفكير والتحقق من المصادر...</span>
          </div>
        )}

        {/* Clear Error Message */}
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm space-y-2.5"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">{error}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onRetryLast}
                className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded-lg hover:bg-red-800 transition-colors whitespace-nowrap shrink-0"
              >
                إعادة المحاولة
              </button>
              <button
                type="button"
                onClick={onDismissError}
                className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                إغلاق التنبيه
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input & Send Form */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 sm:p-4 border-t border-slate-200 bg-slate-50/70"
      >
        <label htmlFor="chat-message-input" className="sr-only">
          اكتب رسالتك للمساعد
        </label>
        <div className="flex items-end gap-2.5">
          <textarea
            id="chat-message-input"
            ref={inputRef}
            rows={2}
            value={draftText}
            onChange={(e) => onDraftTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="اكتب سؤالك هنا... (مثال: كيف أبدأ في تعلم الذكاء الاصطناعي؟)"
            className="flex-1 min-h-[48px] max-h-36 resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5B] focus:outline-2 focus:outline-[#0D6E5B]/20 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || draftText.trim().length === 0}
            className="min-h-[48px] min-w-[88px] px-5 py-2.5 rounded-xl bg-[#0D6E5B] text-white text-sm font-semibold hover:bg-[#095445] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B]"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4 rotate-180" aria-hidden="true" />
            )}
            <span>إرسال</span>
          </button>
        </div>
      </form>
    </section>
  );
}
