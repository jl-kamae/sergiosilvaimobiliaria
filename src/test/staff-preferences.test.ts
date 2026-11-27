import { describe, expect, it } from "vitest";
import { defaultStaffPreferences, parseStaffPreferences, preferenceCopy } from "@/lib/staff-preferences";

describe("staff preferences", () => {
  it("defaults email alerts on and optional prefs off", () => {
    expect(defaultStaffPreferences.email_leads).toBe(true);
    expect(defaultStaffPreferences.email_digest).toBe(false);
    expect(preferenceCopy.map((p) => p.key)).toContain("compact_lists");
  });

  it("parses partial metadata safely", () => {
    expect(parseStaffPreferences({ email_digest: true, compact_lists: true })).toEqual({
      email_leads: true,
      email_visits: true,
      email_digest: true,
      compact_lists: true,
      sound_alerts: false,
    });
    expect(parseStaffPreferences(null)).toEqual(defaultStaffPreferences);
  });
});
