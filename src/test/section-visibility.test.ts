import { describe, expect, it } from "vitest";
import { contentFlagFields } from "@/lib/bo-models";

describe("section visibility flags", () => {
  it("exposes independent toggles for all homepage marketing sections", () => {
    const keys = contentFlagFields.map((f) => f.key);
    expect(keys).toEqual([
      "hide_values",
      "hide_quote",
      "hide_about",
      "hide_buyer_alert",
      "hide_testimonials",
      "hide_sold",
    ]);
  });
});
