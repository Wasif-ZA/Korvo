import type { ScoringSignals } from "@/shared/types/agents";

type Confidence = "high" | "medium" | "low";

export interface ContactRow {
  id: string;
  name: string;
  title: string;
  email: string | null;
  emailConfidence: string | null;
  score: number | null;
  scoreBreakdown: unknown;
  researchBackground: string | null;
  researchAskThis: string | null;
  researchMentionThis: string | null;
  pipelineStage: string;
  updatedAt?: Date;
  createdAt: Date;
}

export interface OutreachRow {
  id: string;
  subject: string;
  body: string;
}

export function toContactData(
  c: ContactRow,
  company: string,
  outreach: OutreachRow | null | undefined,
) {
  const confidence: Confidence =
    c.emailConfidence === "high" || c.emailConfidence === "medium"
      ? c.emailConfidence
      : "low";
  return {
    id: c.id,
    name: c.name,
    title: c.title,
    company,
    email: c.email ?? "",
    confidence,
    score: c.score ?? 0,
    scoreBreakdown: (c.scoreBreakdown as ScoringSignals | null) ?? null,
    researchBackground: c.researchBackground ?? null,
    researchAskThis: c.researchAskThis ?? null,
    researchMentionThis: c.researchMentionThis ?? null,
    stage: c.pipelineStage,
    lastActionAt: (c.updatedAt ?? c.createdAt).toISOString(),
    draft: outreach
      ? {
          id: outreach.id,
          subject: outreach.subject,
          body: outreach.body,
          hook_used: c.researchMentionThis ?? "",
        }
      : null,
  };
}
