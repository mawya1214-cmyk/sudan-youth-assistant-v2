import { useRef, useState } from "react";
import {
  Briefcase,
  Cpu,
  Home,
  Info,
  Lightbulb,
  Mail,
  MessageSquarePlus,
  ShieldCheck,
} from "lucide-react";
import type { ChatMessage, ChatSectionContext, SectionId } from "./types";
import { HERO_IMAGE } from "./data/content";
import { MediaCardImage } from "./components/MediaCardImage";
import { GeminiChatBox } from "./components/GeminiChatBox";
import { SectionsShowcase } from "./components/SectionsShowcase";

const API_BASE: string = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";

function formatTimeArabic(): string {
  try {
    return new Intl.DateTimeFormat("ar-SD", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>("welcome");
  const [chatContext, setChatContext] = useState<ChatSectionContext>("general");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draftText, setDraftText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmittedPayload, setLastSubmittedPayload] = useState<{
    history: ChatMessage[];
    context: ChatSectionContext;
  } | null>(null);

  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const callChatApi = async (
    historyToSend: ChatMessage[],
    contextToSend: ChatSectionContext
  ) => {
    setIsLoading(true);
    setError(null);
    setLastSubmittedPayload({ history: historyToSend, context: contextToSend });

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyToSend.map((m) => ({ role: m.role, text: m.text })),
          section: contextToSend,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        sources?: Array<{ title: string; uri: string }>;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            "تعذّر الحصول على رد من المساعد في الوقت الحالي. يُرجى المحاولة مجدداً."
        );
      }

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: "assistant",
        text: data.reply,
        sources: data.sources,
        section: contextToSend,
        createdAt: formatTimeArabic(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "حدث خطأ غير متوقع في الاتصال. تأكد من الإنترنت وحاول مرة أخرى.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = (
    rawText: string,
    overrideContext?: ChatSectionContext
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const effectiveContext = overrideContext ?? chatContext;
    if (overrideContext) {
      setChatContext(overrideContext);
    }

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: "user",
      text: trimmed,
      section: effectiveContext,
      createdAt: formatTimeArabic(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraftText("");
    void callChatApi(nextHistory, effectiveContext);
  };

  const handleRetryLast = () => {
    if (!lastSubmittedPayload || isLoading) return;
    void callChatApi(lastSubmittedPayload.history, lastSubmittedPayload.context);
  };

  const handleAskFromSection = (prompt: string, context: ChatSectionContext) => {
    setActiveSection("welcome");
    setChatContext(context);
    setTimeout(() => {
      chatContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      handleSendMessage(prompt, context);
    }, 60);
  };

  const handleNewChat = () => {
    if (isLoading) return;
    setMessages([]);
    setError(null);
    setDraftText("");
    setActiveSection("welcome");
    setTimeout(() => {
      chatContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      chatInputRef.current?.focus();
    }, 60);
  };

  const handleSelectNav = (section: SectionId) => {
    setActiveSection(section);
    if (section === "opportunities") setChatContext("opportunities");
    else if (section === "projects") setChatContext("projects");
    else if (section === "ai_learning") setChatContext("ai_learning");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F9] text-slate-900 pb-20 lg:pb-0">
      {/* Top Navigation Bar (Strict 3-Zone Contract on Desktop, Compact 48px on Mobile) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 lg:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => handleSelectNav("welcome")}
            className="font-display font-extrabold text-base sm:text-lg text-slate-900 whitespace-nowrap shrink-0 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E5B]"
          >
            مساعد الشباب السوداني
          </button>

          {/* Zone 2: 4 Single-line Desktop Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {[
              { id: "welcome", label: "الرئيسية" },
              { id: "opportunities", label: "فرص الشباب" },
              { id: "projects", label: "أفكار المشروعات" },
              { id: "ai_learning", label: "تعلم الذكاء الاصطناعي" },
            ].map((nav) => {
              const isCurrent = activeSection === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleSelectNav(nav.id as SectionId)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? "border-[#0D6E5B] text-slate-900 font-semibold"
                      : "border-transparent hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              className="min-h-[38px] lg:min-h-[42px] px-3.5 lg:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-xl bg-[#0D6E5B] text-white hover:bg-[#095445] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>محادثة جديدة</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10 sm:space-y-12">
        {activeSection === "welcome" && (
          <>
            {/* Welcome Screen Hero + Embedded Gemini Chat */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Welcome Title & Editorial Visual */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                <div className="p-5 sm:p-7 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#0D6E5B]">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>منصة إرشاد وتعلّم موثوقة باللغة العربية</span>
                  </div>

                  <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 leading-tight">
                    مساعد الشباب السوداني
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    مساحتك العملية لاستكشاف الفرص الرسمية، تخطيط مشروعات واقعية، وتعلّم مهارات الذكاء الاصطناعي خطوة بخطوة بوضوح وصدق.
                  </p>

                  {/* Quick Jump Row to the 3 Sections */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <a
                      href="#opportunities"
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-700/30 text-center flex items-center justify-center text-xs font-semibold text-slate-800 transition-colors"
                    >
                      فرص الشباب
                    </a>
                    <a
                      href="#projects"
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-700/30 text-center flex items-center justify-center text-xs font-semibold text-slate-800 transition-colors"
                    >
                      أفكار المشروعات
                    </a>
                    <a
                      href="#ai-learning"
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-700/30 text-center flex items-center justify-center text-xs font-semibold text-slate-800 transition-colors"
                    >
                      تعلم الذكاء
                    </a>
                  </div>
                </div>

                <div className="h-44 sm:h-52 lg:h-56 border-t border-slate-100">
                  <MediaCardImage
                    src={HERO_IMAGE}
                    alt="شباب سودانيون يتعاونون في مساحة تعلم مشرقة ومجهزة بالحواسيب"
                    className="w-full h-full"
                  />
                </div>
              </div>

              {/* Gemini AI Chat Box */}
              <div ref={chatContainerRef} className="lg:col-span-7">
                <GeminiChatBox
                  messages={messages}
                  isLoading={isLoading}
                  error={error}
                  sectionContext={chatContext}
                  onSectionContextChange={setChatContext}
                  onSendMessage={handleSendMessage}
                  onRetryLast={handleRetryLast}
                  onDismissError={() => setError(null)}
                  onClearChat={handleNewChat}
                  draftText={draftText}
                  onDraftTextChange={setDraftText}
                  inputRef={chatInputRef}
                />
              </div>
            </div>
          </>
        )}

        {/* Section-specific banner with quick return to Welcome & Chat when focused on a single section */}
        {activeSection !== "welcome" && (
          <div className="flex items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl px-4 py-3 sm:px-6">
            <p className="text-xs sm:text-sm text-slate-600">
              اختر أي بطاقة أدناه للتفاعل مباشرة مع المساعد الذكي، أو عد إلى شاشة المحادثة الرئيسية.
            </p>
            <button
              type="button"
              onClick={() => handleSelectNav("welcome")}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              العودة للمحادثة
            </button>
          </div>
        )}

        {/* Three Core Sections */}
        <SectionsShowcase
          activeSection={activeSection}
          onSelectSection={handleSelectNav}
          onAskAssistant={handleAskFromSection}
        />

        {/* About Card (عن التطبيق) */}
        {activeSection === "welcome" && (
          <section
            aria-labelledby="heading-about-app"
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2.5 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0D6E5B]">
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>عن التطبيق</span>
                </div>
                <h2
                  id="heading-about-app"
                  className="font-display font-bold text-xl sm:text-2xl text-slate-900"
                >
                  مساعد الشباب السوداني
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  منصة عربية ذكية تساعد الشباب السوداني على الوصول إلى الفرص الرسمية الموثقة، استكشاف أفكار المشروعات العملية، وتعلّم مهارات الذكاء الاصطناعي بوضوح.
                </p>
                <p className="text-xs sm:text-sm text-slate-500 pt-1">
                  المطوّر:{" "}
                  <span className="font-semibold text-slate-800">
                    معاوية إسماعيل إبراهيم
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span dir="ltr" className="inline-block text-slate-600">
                    mawya1214@gmail.com
                  </span>
                </p>
              </div>

              <div className="shrink-0">
                <a
                  href="mailto:mawya1214@gmail.com"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D6E5B] text-white text-sm font-medium hover:bg-[#095445] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>تواصل مع المطوّر</span>
                </a>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="space-y-1">
            <p>
              مساعد الشباب السوداني · منصة إرشادية تعليمية باللغة العربية
            </p>
            {activeSection === "welcome" && (
              <p className="font-medium text-slate-600">
                تطوير: معاوية إسماعيل إبراهيم
              </p>
            )}
          </div>
          <p>
            تنبيه مهم: تحقق دائماً من المواعيد والشروط الرسمية عبر المواقع الأصلية للجهات المعلنة.
          </p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (4 destinations, 60px height <= 15% cap with 48px top bar) */}
      <nav
        aria-label="شريط التنقل السريع للهاتف"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 h-[60px]"
      >
        <div className="grid grid-cols-4 h-full max-w-lg mx-auto">
          {[
            { id: "welcome", label: "الرئيسية", icon: Home },
            { id: "opportunities", label: "الفرص", icon: Briefcase },
            { id: "projects", label: "المشروعات", icon: Lightbulb },
            { id: "ai_learning", label: "التعلّم", icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectNav(tab.id as SectionId)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors ${
                  isActive ? "text-[#0D6E5B]" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
