import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/demo/guards", () => ({ isDemoMode: () => true }));

const { PATCH } = await import("@/app/api/contacts/[id]/stage/route");
const { GET } = await import("@/app/api/contacts/route");

function patch(id: string, body: unknown) {
  return PATCH(
    new NextRequest(`http://localhost/api/contacts/${id}/stage`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );
}

describe("demo stage moves", () => {
  it("persists the new stage so a refetch keeps it", async () => {
    const res = await patch("contact-canva-01", { stage: "applied" });
    expect(res.status).toBe(200);
    const list = await (await GET()).json();
    const moved = list.data.find(
      (c: { id: string }) => c.id === "contact-canva-01",
    );
    expect(moved.stage).toBe("applied");
  });

  it("rejects an unknown stage and an unknown contact", async () => {
    expect((await patch("contact-canva-01", { stage: "hired" })).status).toBe(
      400,
    );
    expect((await patch("nope", { stage: "applied" })).status).toBe(404);
  });
});
