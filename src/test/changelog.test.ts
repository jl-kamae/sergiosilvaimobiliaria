import { describe, expect, it } from "vitest";
import { APP_VERSION, changelog, kindLabels, latestVersion } from "@/lib/changelog";

describe("changelog", () => {
  it("keeps a current semver and ordered releases", () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(latestVersion()).toBe(APP_VERSION);
    expect(changelog[0]?.version).toBe(APP_VERSION);
    expect(Object.keys(kindLabels)).toEqual(["major", "minor", "patch"]);
  });

  it("documents major, minor and patch semantics", () => {
    expect(kindLabels.major.hint).toMatch(/incompatíveis/i);
    expect(kindLabels.minor.hint).toMatch(/compatibilidade/i);
    expect(kindLabels.patch.hint).toMatch(/correções/i);
  });
});
