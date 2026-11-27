import { describe, expect, it } from "vitest";
import { facebookShareUrl, propertyShareText, whatsappShareUrl } from "@/lib/property-share";

describe("property share helpers", () => {
  it("builds WhatsApp and Facebook share links", () => {
    const url = "https://exemplo.pt/imoveis/casa-t3";
    const text = propertyShareText("Casa T3", "SSI-101", url);
    expect(text).toContain("SSI-101");
    expect(whatsappShareUrl(text)).toContain("wa.me");
    expect(whatsappShareUrl(text)).toContain(encodeURIComponent("SSI-101"));
    expect(facebookShareUrl(url)).toContain(encodeURIComponent(url));
  });
});
