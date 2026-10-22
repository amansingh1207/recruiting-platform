import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("docker compose configuration", () => {
  it("points core at the scheduling service when SCHEDULING_URL is not set", () => {
    // Resolve the compose file as a fresh clone would, without a SCHEDULING_URL
    // from the shell (CI sets one for the whole job).
    const env = { ...process.env };
    delete env.SCHEDULING_URL;
    const config = JSON.parse(
      execFileSync("docker", ["compose", "config", "--format", "json"], {
        cwd: fileURLToPath(new URL("..", import.meta.url)),
        encoding: "utf8",
        env,
      }),
    ) as { services: { core: { environment: Record<string, string> } } };

    expect(config.services.core.environment.SCHEDULING_URL).toBe("http://scheduling:3002");
  });
});
