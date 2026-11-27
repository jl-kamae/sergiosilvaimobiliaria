/** Regras de caminho no bucket property-photos: fotos públicas vs documentos privados. */

export function isPublicPhotoPath(path: string) {
  return /^[0-9a-f-]{36}\/[0-9a-f-]+\.(jpg|png|webp)$/i.test(path);
}

export function isPrivateDocumentPath(path: string) {
  return /^[0-9a-f-]{36}\/docs\/[0-9a-f-]+\.(pdf|jpg|png|webp)$/i.test(path);
}

export function assertPhotoUploadPath(propertyId: string, path: string) {
  if (!path.startsWith(`${propertyId}/`) || path.includes("/docs/") || !isPublicPhotoPath(path)) {
    throw new Error("Fotografia inválida.");
  }
}

export function assertDocumentUploadPath(propertyId: string, path: string) {
  if (!path.startsWith(`${propertyId}/docs/`) || !isPrivateDocumentPath(path)) {
    throw new Error("Documento inválido.");
  }
}
