import { describe, expect, it } from "vitest";

import { APP_ROLES, hasRole, isPropertyManager } from "@/lib/roles";

// Quem pode fazer o quê na área da equipa. Estas regras mandam em toda a app.
describe("Papéis da equipa", () => {
  it("conhece exatamente os quatro papéis pedidos", () => {
    expect(APP_ROLES).toEqual(["admin", "gestor", "agente", "marketing"]);
  });

  it("não dá acesso a uma conta sem papel", () => {
    expect(hasRole(undefined, "admin")).toBe(false);
    expect(hasRole([], "admin")).toBe(false);
    expect(isPropertyManager(undefined)).toBe(false);
  });

  it("só administrador e gestor gerem imóveis", () => {
    expect(isPropertyManager(["admin"])).toBe(true);
    expect(isPropertyManager(["gestor"])).toBe(true);
    expect(isPropertyManager(["agente"])).toBe(false);
    expect(isPropertyManager(["marketing"])).toBe(false);
  });

  it("um agente não é administrador", () => {
    expect(hasRole(["agente"], "admin")).toBe(false);
    expect(hasRole(["agente"], "agente")).toBe(true);
  });

  it("quem tem vários papéis soma acessos", () => {
    const roles = ["marketing", "gestor"] as const;
    expect(hasRole(roles, "marketing")).toBe(true);
    expect(isPropertyManager(roles)).toBe(true);
    expect(hasRole(roles, "admin")).toBe(false);
  });
});
