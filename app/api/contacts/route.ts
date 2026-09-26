import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/guards";
import {
  DEMO_CONTACTS,
  DEMO_SEARCHES,
  getDemoOutreachForContact,
} from "@/lib/demo/seed";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db/prisma";
import { toContactData } from "@/lib/api/contacts";

export async function GET() {
  if (isDemoMode()) {
    const data = DEMO_CONTACTS.map((c) =>
      toContactData(
        c,
        DEMO_SEARCHES.find((s) => s.id === c.searchId)?.company ?? "Unknown",
        getDemoOutreachForContact(c.id),
      ),
    );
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
    include: {
      search: { select: { company: true } },
      outreach: { take: 1, orderBy: { createdAt: "desc" } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const data = contacts.map((c) =>
    toContactData(c, c.search.company, c.outreach[0]),
  );

  return NextResponse.json({ success: true, data });
}
