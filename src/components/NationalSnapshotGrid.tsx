/**
 * Historical local snapshot cards are intentionally retired.
 * Public NDEO evidence is rendered by NationalSnapshots from the canonical
 * publication-gated API only. Keep the legacy prop shape while older page
 * imports are removed so department routes remain type-safe.
 */
export default function NationalSnapshotGrid(_props: { departmentId?: string }) {
  return null;
}
