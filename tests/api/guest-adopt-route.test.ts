import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockGetUser = vi.fn();
const mockUpdateMany = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(() =>
    Promise.resolve({ auth: { getUser: mockGetUser } }),
  ),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: { search: { updateMany: mockUpdateMany } },
}));

const { POST } = await import("@/app/api/guest/adopt/route");

describe("/api/guest/adopt POST", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
  });

  it("rejects a non-UUID guest session id", async () => {
    const request = new NextRequest("http://localhost/api/guest/adopt", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ guestSessionId: "browser-session" }),
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(mockUpdateMany).not.toHaveBeenCalled();
  });
});
