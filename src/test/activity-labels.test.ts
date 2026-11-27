import { describe, expect, it } from "vitest";
import { initialsFromName, labelForAction, labelForEntity } from "@/lib/activity-labels";

describe("activity labels", () => {
  it("humanizes known audit actions and entities", () => {
    expect(labelForAction("imoveis.criado")).toBe("Criou um imóvel");
    expect(labelForAction("site.fotografia_hero")).toBe("Alterou a fotografia de abertura");
    expect(labelForEntity("contactos")).toBe("Contactos");
  });

  it("builds initials from a display name", () => {
    expect(initialsFromName("João Lima")).toBe("JL");
    expect(initialsFromName("Sérgio")).toBe("SÉ");
  });
});
