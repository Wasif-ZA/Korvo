import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearGuestSearchCount,
  clearGuestSessionId,
  getGuestSearchCount,
  getGuestSessionId,
  getOrCreateGuestSessionId,
  incrementGuestSearchCount,
  setGuestSessionId,
} from "@/lib/guest";

describe("guest storage utilities", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("creates and persists a guest session id when missing", () => {
    const id = getOrCreateGuestSessionId();
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(getGuestSessionId()).toBe(id);
    expect(localStorage.getItem("jobreach_guest_session")).toBe(id);
  });

  it("replaces the legacy shared guest session id with a UUID", () => {
    localStorage.setItem("jobreach_guest_session", "browser-session");

    const id = getOrCreateGuestSessionId();

    expect(id).not.toBe("browser-session");
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(localStorage.getItem("jobreach_guest_session")).toBe(id);
  });

  it("keeps an existing UUID", () => {
    const existingId = "550e8400-e29b-41d4-a716-446655440000";
    localStorage.setItem("jobreach_guest_session", existingId);

    expect(getOrCreateGuestSessionId()).toBe(existingId);
  });

  it("increments guest search count", () => {
    expect(getGuestSearchCount()).toBe(0);
    expect(incrementGuestSearchCount()).toBe(1);
    expect(incrementGuestSearchCount()).toBe(2);
  });

  it("allows explicit session set/clear operations", () => {
    setGuestSessionId("guest-123");
    expect(getGuestSessionId()).toBe("guest-123");
    clearGuestSessionId();
    expect(getGuestSessionId()).toBeNull();
  });

  it("clears guest search count", () => {
    incrementGuestSearchCount();
    clearGuestSearchCount();
    expect(getGuestSearchCount()).toBe(0);
  });
});
