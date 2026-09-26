/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockGetUser, mockFindMany, mockUpdateMany } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockFindMany: vi.fn(),
  mockUpdateMany: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(() =>
    Promise.resolve({ auth: { getUser: mockGetUser } }),
  ),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: { contact: { findMany: mockFindMany, updateMany: mockUpdateMany } },
}));

const { GET } = await import("@/app/api/contacts/route");
const { PATCH } = await import("@/app/api/contacts/[id]/stage/route");

const row = {
  id: "c1",
  name: "Sarah Chen",
  title: "Engineering Manager",
  email: "sarah@canva.com",
  emailConfidence: "medium",
  score: 80,
  scoreBreakdown: null,
  researchBackground: "bg",
  researchAskThis: "ask",
  researchMentionThis: "mention",
  pipelineStage: "contacted",
  createdAt: new Date("2026-09-19T00:00:00Z"),
  updatedAt: new Date("2026-09-20T00:00:00Z"),
  search: { company: "Canva" },
};

beforeEach(() => vi.clearAllMocks());

describe("GET /api/contacts (real mode)", () => {
  it("returns 401 without a signed-in user", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await GET();
    expect(res.status).toBe(401);
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("maps contacts with their latest draft, or null when none", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    mockFindMany.mockResolvedValue([
      { ...row, outreach: [{ id: "o1", subject: "Hi", body: "Body" }] },
      { ...row, id: "c2", emailConfidence: null, email: null, outreach: [] },
    ]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFindMany.mock.calls[0][0].where).toEqual({
      deletedAt: null,
      search: { userId: "user-1", deletedAt: null },
    });
    expect(body.data[0]).toMatchObject({
      id: "c1",
      company: "Canva",
      confidence: "medium",
      stage: "contacted",
      lastActionAt: "2026-09-20T00:00:00.000Z",
      draft: { id: "o1", subject: "Hi", body: "Body", hook_used: "mention" },
    });
    expect(body.data[1]).toMatchObject({
      confidence: "low",
      email: "",
      draft: null,
    });
  });
});

describe("PATCH /api/contacts/[id]/stage (real mode)", () => {
  const call = (body: unknown) =>
    PATCH(
      new NextRequest("http://localhost/api/contacts/c1/stage", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
      { params: Promise.resolve({ id: "c1" }) },
    );

  it("rejects an unknown stage", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    const res = await call({ stage: "hired" });
    expect(res.status).toBe(400);
    expect(mockUpdateMany).not.toHaveBeenCalled();
  });

  it("returns 404 when the contact is not the user's", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    mockUpdateMany.mockResolvedValue({ count: 0 });
    const res = await call({ stage: "applied" });
    expect(res.status).toBe(404);
    expect(mockUpdateMany.mock.calls[0][0].where).toEqual({
      id: "c1",
      deletedAt: null,
      search: { userId: "user-1" },
    });
  });

  it("updates the stage for the owner", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    mockUpdateMany.mockResolvedValue({ count: 1 });
    const res = await call({ stage: "applied" });
    expect(res.status).toBe(200);
    expect((await res.json()).data).toEqual({ id: "c1", stage: "applied" });
  });
});
