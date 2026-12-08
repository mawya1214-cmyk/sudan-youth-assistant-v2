import { useState } from "react";
import {
  ArrowUpLeft,
  BookOpen,
  Briefcase,
  Cpu,
  ExternalLink,
  Info,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import type { ChatSectionContext, SectionId } from "../types";
import {
  AI_LEARNING_IMAGE,
  AI_LESSONS,
  OPPORTUNITIES_IMAGE,
  OPPORTUNITY_PORTALS,
  PROJECT_IDEAS,
  PROJECTS_IMAGE,
} from "../data/content";
import { MediaCardImage } from "./MediaCardImage";

interface SectionsShowcaseProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  onAskAssistant: (prompt: string, context: ChatSectionContext) => void;
}

export function SectionsShowcase({
  activeSection,
  onSelectSection,
  onAskAssistant,
}: SectionsShowcaseProps) {
  const [oppFilter, setOppFilter] = useState<
    "all" | "scholarships" | "courses" | "remote_volunteering"
  >("all");
  const [projFilter, setProjFilter] = useState<
    "all" | "digital" | "local" | "energy_food"
  >("all");

  const showOpportunities =
    activeSection === "welcome" || activeSection === "opportunities";
  const showProjects =
    activeSection === "welcome" || activeSection === "projects";
  const showAiLearning =
    activeSection === "welcome" || activeSection === "ai_learning";

  const filteredOpportunities =
    oppFilter === "all"
      ? OPPORTUNITY_PORTALS
      : OPPORTUNITY_PORTALS.filter((item) => item.category === oppFilter);

  const filteredProjects =
    projFilter === "all"
      ? PROJECT_IDEAS
      : PROJECT_IDEAS.filter((item) => item.category === projFilter);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Section 1: فرص الشباب */}
      {showOpportunities && (
        <section id="opportunities" aria-labelledby="heading-opportunities" className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 min-h-[200px] lg:min-h-[260px]">
              <MediaCardImage
                src={OPPORTUNITIES_IMAGE}
                alt="مكتب مشرق يطل على النيل يرمز إلى فرص التعليم والمنح"
                className="w-full h-full"
              />
            </div>
            <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0D6E5B]">
                  <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>القسم الأول · بوابات رسمية موثقة</span>
                </div>
                <h2
                  id="heading-opportunities"
                  className="font-display font-bold text-2xl sm:text-3xl text-slate-900"
                >
                  فرص الشباب
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  بوابات رسمية وموثوقة للمنح الدراسية، المساقات المجانية، والتطوع الرقمي عن بُعد. التزاماً بالشفافية، لا نعرض مواعيد إغلاق إلا من المصدر الرسمي مباشرة.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: "all", label: "الكل" },
                    { id: "scholarships", label: "منح أكاديمية" },
                    { id: "courses", label: "تدريب وشهادات" },
                    { id: "remote_volunteering", label: "تطوع رقمي" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        setOppFilter(
                          tab.id as "all" | "scholarships" | "courses" | "remote_volunteering"
                        )
                      }
                      className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        oppFilter === tab.id
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeSection === "welcome" && (
                  <button
                    type="button"
                    onClick={() => onSelectSection("opportunities")}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#0D6E5B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>تركيز على القسم</span>
                    <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOpportunities.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{item.organization}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.categoryLabel}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-start gap-2 text-xs text-[#0D6E5B]">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item.verificationNote}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onAskAssistant(item.assistantPrompt, "opportunities")}
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      اسأل المساعد عن التقديم
                    </button>
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>الموقع</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: أفكار المشروعات */}
      {showProjects && (
        <section id="projects" aria-labelledby="heading-projects" className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 min-h-[200px] lg:min-h-[260px]">
              <MediaCardImage
                src={PROJECTS_IMAGE}
                alt="طاولة عمل تضم نموذج لوح شمسي ومخططات لمشروع شاب"
                className="w-full h-full"
              />
            </div>
            <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
                  <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>القسم الثاني · اقتراحات وإرشادات عامة</span>
                </div>
                <h2
                  id="heading-projects"
                  className="font-display font-bold text-2xl sm:text-3xl text-slate-900"
                >
                  أفكار المشروعات
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  نماذج مشروعات مرنة تناسب التحديات العملية للشباب السوداني بتكلفة تأسيس مدروسة. هذه الأفكار إرشادات عامة يمكنك تخصيصها مع المساعد وفق مدينتك وميزانيتك.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: "all", label: "الكل" },
                    { id: "digital", label: "رقمي وعن بُعد" },
                    { id: "local", label: "خدمات محلية" },
                    { id: "energy_food", label: "طاقة وإنتاج" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        setProjFilter(
                          tab.id as "all" | "digital" | "local" | "energy_food"
                        )
                      }
                      className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        projFilter === tab.id
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeSection === "welcome" && (
                  <button
                    type="button"
                    onClick={() => onSelectSection("projects")}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#0D6E5B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>تركيز على القسم</span>
                    <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((idea) => (
              <article
                key={idea.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{idea.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{idea.capitalLevel}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 leading-snug">
                    {idea.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {idea.summary}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                    <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-slate-800">الخطوة الأولى: </strong>
                      {idea.firstStep}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAskAssistant(idea.assistantPrompt, "projects")}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#0D6E5B] text-white text-xs font-medium hover:bg-[#095445] transition-colors whitespace-nowrap"
                  >
                    طوّر خطة التنفيذ مع المساعد
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Section 3: تعلم الذكاء الاصطناعي */}
      {showAiLearning && (
        <section id="ai-learning" aria-labelledby="heading-ai-learning" className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 min-h-[200px] lg:min-h-[260px]">
              <MediaCardImage
                src={AI_LEARNING_IMAGE}
                alt="حاسوب محمول ودفتر ملاحظات على طاولة مضاءة لتعلم الذكاء الاصطناعي"
                className="w-full h-full"
              />
            </div>
            <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0D6E5B]">
                  <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>القسم الثالث · مسار تعليمي تفاعلي بالعربية</span>
                </div>
                <h2
                  id="heading-ai-learning"
                  className="font-display font-bold text-2xl sm:text-3xl text-slate-900"
                >
                  تعلم الذكاء الاصطناعي
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  منهج عملي متدرج يساعدك على فهم أدوات الذكاء الاصطناعي، كتابة الأوامر الفعّالة، وتوظيفها بأمانة في الدراسة والعمل الحر وبناء الحلول التقنية.
                </p>
              </div>

              {activeSection === "welcome" && (
                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onSelectSection("ai_learning")}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#0D6E5B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>تركيز على القسم</span>
                    <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {AI_LESSONS.map((lesson) => (
              <article
                key={lesson.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-semibold text-[#0D6E5B]">
                      {lesson.stepNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.levelLabel}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 leading-snug">
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {lesson.summary}
                  </p>
                  <ul className="space-y-1.5 pt-1 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                    {lesson.outcomes.map((outcome) => (
                      <li key={outcome}>{outcome}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onAskAssistant(lesson.assistantPrompt, "ai_learning")}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white text-xs sm:text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>جرّب هذا الدرس تفاعلياً مع المساعد</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
