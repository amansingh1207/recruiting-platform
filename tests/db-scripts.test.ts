import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { scripts: Record<string, string> };

describe("database scripts", () => {
  it("updates the schema without dropping existing data", () => {
    expect(packageJson.scripts["db:push"]).toBe("pnpm migrate");
  });
});
