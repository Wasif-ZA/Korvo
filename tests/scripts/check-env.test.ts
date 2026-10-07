import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

function runBuildCheck(demoMode: boolean) {
  return spawnSync(
    process.execPath,
    [
      path.join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs"),
      path.join(process.cwd(), "scripts", "check-env.ts"),
      "--mode=build",
    ],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      env: {
        ...process.env,
        NEXT_PUBLIC_DEMO_MODE: String(demoMode),
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
        PRISMA_ACCELERATE_URL: "",
      },
    },
  );
}

describe("scripts/check-env", () => {
  it("fails in real mode without PRISMA_ACCELERATE_URL", () => {
    const result = runBuildCheck(false);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("PRISMA_ACCELERATE_URL");
  });

  it("passes in demo mode without PRISMA_ACCELERATE_URL", () => {
    const result = runBuildCheck(true);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain(
      "All required environment variables are set",
    );
  });
});
