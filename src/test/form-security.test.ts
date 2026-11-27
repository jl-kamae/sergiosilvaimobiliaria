import { describe, expect, it } from "vitest";
import { gdprPurposeCopy, isHoneypotTriggered } from "@/lib/form-security";
import {
  assertDocumentUploadPath,
  assertPhotoUploadPath,
  isPrivateDocumentPath,
  isPublicPhotoPath,
} from "@/lib/storage-integrity";

describe("form security", () => {
  it("detects filled honeypot values", () => {
    expect(isHoneypotTriggered("")).toBe(false);
    expect(isHoneypotTriggered("   ")).toBe(false);
    expect(isHoneypotTriggered("http://spam.test")).toBe(true);
  });

  it("keeps explicit RGPD purpose copy for public forms", () => {
    expect(gdprPurposeCopy.avaliacao.purpose).toMatch(/avaliação gratuita/i);
    expect(gdprPurposeCopy.alerta_comprador.consent).toMatch(/imóveis correspondentes/i);
    expect(gdprPurposeCopy.visita.purpose).toMatch(/visita/i);
  });
});

describe("storage integrity", () => {
  const propertyId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
  const photo = `${propertyId}/11111111-2222-3333-4444-555555555555.jpg`;
  const doc = `${propertyId}/docs/11111111-2222-3333-4444-555555555555.pdf`;

  it("separates public photo paths from private document paths", () => {
    expect(isPublicPhotoPath(photo)).toBe(true);
    expect(isPrivateDocumentPath(photo)).toBe(false);
    expect(isPrivateDocumentPath(doc)).toBe(true);
    expect(isPublicPhotoPath(doc)).toBe(false);
  });

  it("rejects cross-kind upload paths", () => {
    expect(() => assertPhotoUploadPath(propertyId, doc)).toThrow(/Fotografia inválida/);
    expect(() => assertDocumentUploadPath(propertyId, photo)).toThrow(/Documento inválido/);
    expect(() => assertPhotoUploadPath(propertyId, photo)).not.toThrow();
    expect(() => assertDocumentUploadPath(propertyId, doc)).not.toThrow();
  });
});
