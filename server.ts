import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ClientMessage {
  role: "user" | "assistant";
  text: string;
}

type AssistantSection = "general" | "opportunities" | "projects" | "ai_learning";

interface GroundingSource {
  title: string;
  uri: string;
}

const SECTION_GUIDANCE: Record<AssistantSection, string> = {
  general:
    "المستخدم في المحادثة العامة لمساعد الشباب السوداني. أجب بوضوح وواقعية، وقدّم خطوات عملية مناسبة لواقع الشباب السوداني داخل السودان وفي المهجر.",
  opportunities:
    "المستخدم يستفسر ضمن قسم (فرص الشباب). ركّز على المنح الدراسية، الزمالات، برامج التدريب، والعمل عن بُعد. تشدّد للغاية في عدم اختلاق أي منحة أو موعد إغلاق؛ إذا لم يتحقق موعد التقديم من البحث المباشر فصرّح بذلك ووجّه المستخدم للموقع الرسمي للجهة.",
  projects:
    "المستخدم يستفسر ضمن قسم (أفكار المشروعات). ساعده في صياغة أفكار مشروعات واقعية منخفضة التكلفة وقابلة للتنفيذ في السوق السوداني أو عن بُعد، مع توضيح أن الخطط والتقديرات المالية الأولية هي اقتراحات وإرشادات عامة وليست دراسة جدوى معتمدة.",
  ai_learning:
    "المستخدم يستفسر ضمن قسم (تعلّم الذكاء الاصطناعي). اشرح المفاهيم والأدوات التقنية بأسلوب مبسّط وعملي باللغة العربية مع أمثلة تطبيقية وتدريبات قصيرة تساعده في الدراسة والعمل.",
};

function buildSystemInstruction(section: AssistantSection): string {
  return `أنت "مساعد الشباب السوداني"، مستشار رقمي موثوق ومهني يخدم الشباب السوداني داخل السودان وفي المهجر باللغة العربية.

القواعد الصارمة للصدق والدقة:
1. يُمنع منعاً باتاً اختلاق أو تخمين أي منح دراسية، أو فرص عمل، أو برامج تمويل، أو مواعيد إغلاق (Deadlines)، أو رسوم، أو إعلانات رسمية.
2. ميّز بوضوح تام في إجاباتك بين:
   - **معلومات موثقة / مصادر رسمية**: تقتصر على الحقائق الثابتة أو ما ورد في نتائج البحث المرفقة، مع التنبيه الدائم بضرورة مراجعة الموقع الرسمي للجهة قبل التقديم للتأكد من حالة التقديم الحالية والمواعيد.
   - **اقتراحات وإرشادات عامة**: النصائح، الأفكار، الخطط المقترحة، ومسودات الرسائل أو المشروعات.
3. استخدم عنوانين فرعيين واضحين عند الحاجة (مثل: "معلومات موثقة ومصادر للتحقق" و"اقتراحات وإرشادات عامة") حتى لا يختلط الواقع الموثق بالرأي أو الاقتراح.
4. إذا سأل المستخدم عن منحة أو موعد إغلاق ولم تتأكد من الموعد الحالي من البحث، اذكر بوضوح: "لا تتوفر لديّ بيانات مؤكدة حول الموعد الحالي للتقديم، ويُرجى التحقق مباشرة عبر الموقع الرسمي للجهة."
5. لا تخترع أي روابط إلكترونية من الذاكرة؛ اذكر فقط أسماء الجهات الرسمية أو الروابط المؤكدة من نتائج البحث.
6. اجعل ردودك منظمة، مختصرة قدر الإمكان ومفيدة على شاشات الهواتف المحمولة، واستخدم نقاطاً واضحة ولغة عربية فصيحة سلسة ومحترمة.

سياق القسم الحالي:
${SECTION_GUIDANCE[section]}`;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null) {
    const maybe = err as { status?: number; statusCode?: number };
    return maybe.status ?? maybe.statusCode;
  }
  return undefined;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const status = getErrorStatus(err);
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (status === 400 || rawMessage.includes("API_KEY_INVALID")) {
    return {
      status: 400,
      message: "تعذّر قبول الطلب أو التحقق من إعدادات الاتصال بخدمة الذكاء الاصطناعي. يُرجى المحاولة بصياغة أخرى أو مراجعة الإعدادات.",
    };
  }
  if (status === 403 || rawMessage.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message: "لا تتوفر صلاحية الوصول لخدمة الذكاء الاصطناعي حالياً. يُرجى مراجعة إعدادات المفتاح لدى مشغّل التطبيق.",
    };
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "تم الوصول إلى الحد الأقصى للطلبات حالياً. يُرجى الانتظار قليلاً ثم إعادة المحاولة.",
    };
  }
  if (status === 404 || rawMessage.includes("NOT_FOUND")) {
    return {
      status: 502,
      message: "النموذج المطلوب غير متاح مؤقتاً. يُرجى المحاولة لاحقاً.",
    };
  }
  return {
    status: 502,
    message: "حدث خطأ أثناء الاتصال بمساعد الذكاء الاصطناعي. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.",
  };
}

async function startServer() {
  const app = express();
  app.use((req, res, next) => {
    const allowed = new Set([
      "https://localhost",
      "http://localhost",
      "capacitor://localhost",
      ...(process.env.ALLOWED_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean) ?? []),
    ]);
    const origin = req.headers.origin;
    if (origin && allowed.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/chat", async (req, res) => {
    const body = req.body as {
      messages?: unknown;
      section?: unknown;
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({
        error: "الرجاء كتابة رسالة صالحة قبل الإرسال.",
      });
      return;
    }

    const validSections: AssistantSection[] = [
      "general",
      "opportunities",
      "projects",
      "ai_learning",
    ];
    const section: AssistantSection =
      typeof body.section === "string" &&
      validSections.includes(body.section as AssistantSection)
        ? (body.section as AssistantSection)
        : "general";

    const sanitizedMessages: ClientMessage[] = [];
    for (const item of body.messages.slice(-24)) {
      if (
        typeof item === "object" &&
        item !== null &&
        "role" in item &&
        "text" in item
      ) {
        const role = (item as { role: unknown }).role;
        const text = (item as { text: unknown }).text;
        if (
          (role === "user" || role === "assistant") &&
          typeof text === "string" &&
          text.trim().length > 0
        ) {
          sanitizedMessages.push({
            role,
            text: text.trim().slice(0, 4000),
          });
        }
      }
    }

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[sanitizedMessages.length - 1].role !== "user"
    ) {
      res.status(400).json({
        error: "يجب أن تنتهي المحادثة برسالة من المستخدم.",
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "خدمة المحادثة غير مهيأة حالياً لعدم توفر مفتاح الخدمة في الخادم.",
      });
      return;
    }

    const contents = sanitizedMessages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.text }],
    }));

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL?.trim() || "gemini-4-hydrogen",
          contents,
          config: {
            systemInstruction: buildSystemInstruction(section),
            ...(process.env.GEMINI_SEARCH === "on"
              ? { tools: [{ googleSearch: {} }] }
              : {}),
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        });

        const reply = response.text?.trim();
        if (!reply) {
          res.status(502).json({
            error: "لم يُرجع المساعد نصاً لهذه الرسالة. حاول إعادة صياغة سؤالك.",
          });
          return;
        }

        const rawChunks =
          response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const seenUris = new Set<string>();
        const sources: GroundingSource[] = [];

        for (const chunk of rawChunks) {
          const web = chunk?.web;
          if (web?.uri && !seenUris.has(web.uri)) {
            seenUris.add(web.uri);
            sources.push({
              uri: web.uri,
              title: web.title?.trim() || web.uri,
            });
          }
        }

        res.json({
          reply,
          sources: sources.slice(0, 5),
          section,
        });
        return;
      } catch (err) {
        lastError = err;
        console.error("Gemini error:", err instanceof Error ? err.message : err);
        const status = getErrorStatus(err);
        const isTransient = status === 500 || status === 503 || status === undefined;
        if (attempt < 2 && isTransient) {
          await sleep(450 * (attempt + 1));
          continue;
        }
        break;
      }
    }

    const mapped = mapGeminiError(lastError);
    res.status(mapped.status).json({ error: mapped.message });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
