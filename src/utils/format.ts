import type { PackageSummary, SortOption } from "../types/packagist";

const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("pt-BR");

export function formatCompact(n: number): string {
  return compact.format(n);
}

export function formatInt(n: number): string {
  return full.format(n);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(d);
}

export function composerRequire(name: string, dev = false): string {
  return "composer require " + (dev ? "--dev " : "") + name;
}

export function sortPackages(list: PackageSummary[], sort: SortOption): PackageSummary[] {
  const copy = [...list];
  switch (sort) {
    case "downloads":
      return copy.sort((a, b) => b.downloads - a.downloads);
    case "favers":
      return copy.sort((a, b) => b.favers - a.favers);
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    default:
      return copy;
  }
}

export function filterByVendor(list: PackageSummary[], vendor: string): PackageSummary[] {
  if (!vendor) return list;
  return list.filter((p) => p.vendor === vendor);
}

export function topVendors(list: PackageSummary[], limit = 6): { vendor: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of list) counts.set(p.vendor, (counts.get(p.vendor) ?? 0) + 1);
  return [...counts.entries()]
    .map(([vendor, count]) => ({ vendor, count }))
    .sort((a, b) => b.count - a.count || a.vendor.localeCompare(b.vendor))
    .slice(0, limit);
}

export function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

export function isSummaryArray(v: unknown): v is PackageSummary[] {
  return (
    Array.isArray(v) &&
    v.every((x) => x && typeof x === "object" && typeof (x as PackageSummary).name === "string")
  );
}
