import { describe, expect, it } from "vitest";
import { detectBrowserLocale, isLocale, resolveInitialLocale } from "@/lib/i18n";
import { messages, translate, localizedCms } from "@/lib/i18n-messages";
import { extractI18n, mergeI18n, localizedPropertyText, emptyI18n, I18N_MARKER } from "@/lib/property-i18n";

describe("i18n locale detection", () => {
  it("maps English browser languages to en", () => {
    expect(detectBrowserLocale("en")).toBe("en");
    expect(detectBrowserLocale("en-GB")).toBe("en");
    expect(detectBrowserLocale("en-US")).toBe("en");
  });

  it("defaults non-English to pt", () => {
    expect(detectBrowserLocale("pt-PT")).toBe("pt");
    expect(detectBrowserLocale("fr-FR")).toBe("pt");
    expect(detectBrowserLocale("")).toBe("pt");
  });

  it("validates locale values", () => {
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("es")).toBe(false);
  });

  it("resolves without storage to browser preference", () => {
    expect(["pt", "en"]).toContain(resolveInitialLocale());
  });
});

describe("i18n messages", () => {
  it("keeps matching keys in pt and en dictionaries", () => {
    expect(Object.keys(messages.pt).sort()).toEqual(Object.keys(messages.en).sort());
  });

  it("translates UI strings", () => {
    expect(translate("pt", "nav.properties")).toBe("Imóveis");
    expect(translate("en", "nav.properties")).toBe("Properties");
  });

  it("uses CMS English override then dictionary fallback", () => {
    expect(localizedCms("en", { hero_title_en: "Custom EN" }, "hero_title", "hero.title")).toBe("Custom EN");
    expect(localizedCms("en", {}, "hero_title", "hero.title")).toBe(translate("en", "hero.title"));
    expect(localizedCms("pt", { hero_title: "Custom PT" }, "hero_title", "hero.title")).toBe("Custom PT");
  });
});

describe("property i18n features blob", () => {
  it("merges and extracts title/description in English", () => {
    const features = mergeI18n(["Garagem"], { title_en: "Bright flat", description_en: "Near the park." });
    expect(features).toContain("Garagem");
    expect(extractI18n(features)).toEqual({ title_en: "Bright flat", description_en: "Near the park." });
  });

  it("removes empty i18n blob", () => {
    const features = mergeI18n([{ [I18N_MARKER]: true, title_en: "X", description_en: "Y" }], emptyI18n());
    expect(extractI18n(features)).toEqual(emptyI18n());
    expect(features.every((f) => typeof f === "string")).toBe(true);
  });

  it("falls back to Portuguese when English is missing", () => {
    expect(
      localizedPropertyText("en", { title: "Apartamento T2", description: "Centro" }, emptyI18n()),
    ).toEqual({ title: "Apartamento T2", description: "Centro" });
    expect(
      localizedPropertyText("en", { title: "Apartamento T2", description: "Centro" }, {
        title_en: "T2 flat",
        description_en: "City centre",
      }),
    ).toEqual({ title: "T2 flat", description: "City centre" });
  });
});
