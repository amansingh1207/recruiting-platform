import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("local environment example", () => {
  it("provides a JWT secret for fresh local development setups", () => {
    const exampleEnv = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
    const jwtSecret = exampleEnv.match(/^JWT_SECRET=(.*)$/m)?.[1];

    expect(jwtSecret?.trim()).toBeTruthy();
  });
});
