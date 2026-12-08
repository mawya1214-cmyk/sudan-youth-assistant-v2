export type SectionId = "welcome" | "opportunities" | "projects" | "ai_learning";

export type ChatSectionContext =
  | "general"
  | "opportunities"
  | "projects"
  | "ai_learning";

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: GroundingSource[];
  section?: ChatSectionContext;
  createdAt: string;
}

export interface OpportunityPortal {
  id: string;
  title: string;
  organization: string;
  category: "scholarships" | "courses" | "remote_volunteering";
  categoryLabel: string;
  description: string;
  verificationNote: string;
  officialUrl: string;
  assistantPrompt: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  category: "digital" | "local" | "energy_food";
  categoryLabel: string;
  capitalLevel: string;
  summary: string;
  firstStep: string;
  assistantPrompt: string;
}

export interface AiLesson {
  id: string;
  stepNumber: string;
  levelLabel: string;
  title: string;
  summary: string;
  outcomes: string[];
  assistantPrompt: string;
}
