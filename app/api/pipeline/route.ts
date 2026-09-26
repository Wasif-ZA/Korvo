import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/guards";
import { DEMO_CONTACTS, DEMO_SEARCHES } from "@/lib/demo/seed";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  if (isDemoMode()) {
    const data = DEMO_CONTACTS.map((c) => ({
      id: c.id,
      name: c.name,
      company:
        DEMO_SEARCHES.find((s) => s.id === c.searchId)?.company ?? "Unknown",
      confidence: c.emailConfidence as "high" | "medium" | "low",
      lastActionAt: c.createdAt.toISOString(),
      stage: c.pipelineStage,
    }));
    return NextResponse.json({ success: true, data });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contacts = await prisma.contact.findMany({
    where: { deletedAt: null, search: { userId: user.id, deletedAt: null } },
    select: {
      id: true,
      name: true,
      emailConfidence: true,
      pipelineStage: true,
      updatedAt: true,
      search: { select: { company: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const data = contacts.map((c) => ({
    id: c.id,
    name: c.name,
    company: c.search.company,
    confidence: (c.emailConfidence ?? "low") as "high" | "medium" | "low",
    lastActionAt: c.updatedAt.toISOString(),
    stage: c.pipelineStage,
  }));

  return NextResponse.json({ success: true, data });
}
