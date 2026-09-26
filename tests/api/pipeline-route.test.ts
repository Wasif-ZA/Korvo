/**
 * @vitest-environment node
 */
import { describe, it, expect, vi } from "vitest";

const { mockGetUser, mockFindMany } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockFindMany: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(() =>
    Promise.resolve({ auth: { getUser: mockGetUser } }),
  ),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: { contact: { findMany: mockFindMany } },
}));

const { GET } = await import("@/app/api/pipeline/route");

describe("GET /api/pipeline (real mode)", () => {
  it("returns 401 without a signed-in user", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await GET();
    expect(res.status).toBe(401);
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns the user's contacts in the Kanban shape", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    mockFindMany.mockResolvedValue([
      {
        id: "c1",
        name: "Sarah Chen",
        emailConfidence: null,
        pipelineStage: "contacted",
        updatedAt: new Date("2026-09-20T00:00:00Z"),
        search: { company: "Canva" },
      },
    ]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFindMany.mock.calls[0][0].where).toEqual({
      deletedAt: null,
      search: { userId: "user-1", deletedAt: null },
    });
    expect(body.data).toEqual([
      {
        id: "c1",
        name: "Sarah Chen",
        company: "Canva",
        confidence: "low",
        lastActionAt: "2026-09-20T00:00:00.000Z",
        stage: "contacted",
      },
    ]);
  });
});
