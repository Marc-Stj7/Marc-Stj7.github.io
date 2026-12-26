// Export de la version statique : le snapshot publié devient le fichier catalog.v1.json du frontend (ADR-0007).
import type { CatalogSnapshot } from '../domain/catalog.js';
import type { ExportRecord } from '../domain/inbox.js';
import type { Repositories } from '../repositories/ports.js';
import { sha256Hex } from '../security/digest.js';

export interface ExportResult {
  snapshot: CatalogSnapshot;
  json: string;
  record: ExportRecord;
}

/** Produit le snapshot publié, calcule son empreinte et trace l'export (table export_statique). */
export async function exportStatic(repos: Repositories, now: Date, adminId: string | null): Promise<ExportResult> {
  const snapshot = await repos.catalog.getSnapshot({ publishedOnly: true, generatedAt: now });
  const json = `${JSON.stringify(snapshot, null, 2)}\n`;
  const record = await repos.admin.recordExport({ adminId, startedAt: now, sha256: sha256Hex(json), projectCount: snapshot.projects.length });
  return { snapshot, json, record };
}
