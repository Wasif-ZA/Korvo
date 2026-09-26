import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isDemoMode } from "@/lib/demo/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db/prisma";

const stageSchema = z.object({
  stage: z.enum([
    "identified",
    "contacted",
    "responded",
    "chatted",
    "applied",
    "interviewing",
  ]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (isDemoMode()) {
    const body = (await request.json().catch(() => ({}))) as {
      stage?: string;
    };
    return NextResponse.json({
      success: true,
      data: { id, stage: body.stage ?? "identified" },
    });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const parsed = stageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid stage" },
      { status: 400 },
    );
  }

  const { count } = await prisma.contact.updateMany({
    where: { id, deletedAt: null, search: { userId: user.id } },
    data: { pipelineStage: parsed.data.stage },
  });
  if (count === 0) {
    return NextResponse.json(
      { success: false, error: "Contact not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({
    success: true,
    data: { id, stage: parsed.data.stage },
  });
}
