import type { PackageDetail, PackageSummary, PackageVersion, SearchResult } from "../types/packagist";

export const PACKAGIST_URL = "https://packagist.org";

export class ApiError extends Error {}

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const optNum = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com o Packagist. Verifique sua internet.");
  }
  if (res.status === 404) throw new ApiError("Pacote não encontrado no Packagist.");
  if (!res.ok) throw new ApiError("O Packagist respondeu com erro " + res.status + ".");
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError("Resposta inválida do Packagist.");
  }
}

interface RawSummary {
  name?: string;
  description?: string | null;
  url?: string;
  repository?: string | null;
  downloads?: number;
  favers?: number;
}

export function normalizeSummary(raw: RawSummary): PackageSummary | null {
  if (!raw || typeof raw.name !== "string" || !raw.name.includes("/")) return null;
  return {
    name: raw.name,
    vendor: raw.name.split("/")[0],
    description: raw.description?.trim() || "Sem descrição.",
    url: raw.url || PACKAGIST_URL + "/packages/" + raw.name,
    repository: raw.repository || null,
    downloads: num(raw.downloads),
    favers: num(raw.favers),
  };
}

export function buildSearchUrl(query: string, page = 1): string {
  const params = new URLSearchParams({ q: query.trim(), page: String(Math.max(1, Math.floor(page))) });
  return PACKAGIST_URL + "/search.json?" + params.toString();
}

export const POPULAR_URL = PACKAGIST_URL + "/explore/popular.json";

export function buildDetailUrl(name: string): string {
  const [vendor, pkg] = name.trim().split("/");
  return PACKAGIST_URL + "/packages/" + encodeURIComponent(vendor ?? "") + "/" + encodeURIComponent(pkg ?? "") + ".json";
}

interface RawList {
  results?: RawSummary[];
  packages?: RawSummary[];
  total?: number;
  next?: string | null;
}

function normalizeList(data: RawList): SearchResult {
  const list = data.results ?? data.packages ?? [];
  const packages = (Array.isArray(list) ? list : []).map(normalizeSummary).filter((p): p is PackageSummary => p !== null);
  return { packages, total: typeof data.total === "number" ? data.total : packages.length, hasMore: Boolean(data.next) };
}

export async function searchPackages(query: string, page = 1, signal?: AbortSignal): Promise<SearchResult> {
  if (!query.trim()) return fetchPopular(signal);
  return normalizeList(await getJson<RawList>(buildSearchUrl(query, page), signal));
}

export async function fetchPopular(signal?: AbortSignal): Promise<SearchResult> {
  const res = normalizeList(await getJson<RawList>(POPULAR_URL, signal));
  return { ...res, hasMore: false };
}

interface RawVersion {
  version?: string;
  time?: string;
  license?: string[];
  require?: Record<string, string>;
  keywords?: string[];
  homepage?: string;
}

interface RawDetail {
  package?: {
    name?: string;
    description?: string | null;
    repository?: string | null;
    type?: string;
    time?: string;
    github_stars?: number;
    github_forks?: number;
    dependents?: number;
    suggesters?: number;
    downloads?: { total?: number; monthly?: number; daily?: number };
    favers?: number;
    maintainers?: { name?: string }[];
    versions?: Record<string, RawVersion> | RawVersion[];
  };
}

export function isDevVersion(version: string): boolean {
  return /dev/i.test(version);
}

export function compareVersionsDesc(a: string, b: string): number {
  const parse = (v: string) =>
    v
      .replace(/^v/i, "")
      .split(/[.\-+]/)
      .map((p) => (/^\d+$/.test(p) ? Number(p) : -1));
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function normalizeDetail(raw: RawDetail): PackageDetail {
  const p = raw.package;
  if (!p || typeof p.name !== "string") throw new ApiError("Pacote não encontrado no Packagist.");
  const rawVersions = Array.isArray(p.versions) ? p.versions : Object.values(p.versions ?? {});
  const versions: PackageVersion[] = rawVersions
    .filter((v) => typeof v.version === "string")
    .map((v) => ({
      version: v.version as string,
      time: v.time ?? null,
      license: Array.isArray(v.license) ? v.license : [],
      phpRequirement: v.require?.php ?? null,
      dev: isDevVersion(v.version as string),
    }))
    .sort((a, b) => {
      if (a.dev !== b.dev) return a.dev ? 1 : -1;
      return compareVersionsDesc(a.version, b.version);
    });
  const latestStable = versions.find((v) => !v.dev) ?? null;
  const newest = rawVersions[0];
  const summary = normalizeSummary({
    name: p.name,
    description: p.description,
    repository: p.repository,
    downloads: p.downloads?.total,
    favers: p.favers,
  });
  return {
    ...(summary as PackageSummary),
    type: p.type ?? null,
    githubStars: optNum(p.github_stars),
    githubForks: optNum(p.github_forks),
    dependents: optNum(p.dependents),
    suggesters: optNum(p.suggesters),
    monthlyDownloads: optNum(p.downloads?.monthly),
    dailyDownloads: optNum(p.downloads?.daily),
    maintainers: (p.maintainers ?? []).map((m) => m.name ?? "").filter(Boolean),
    versions,
    latestStable,
    keywords: Array.isArray(newest?.keywords) ? newest.keywords : [],
    homepage: newest?.homepage ?? null,
    createdAt: p.time ?? null,
  };
}

export async function fetchPackageDetail(name: string, signal?: AbortSignal): Promise<PackageDetail> {
  return normalizeDetail(await getJson<RawDetail>(buildDetailUrl(name), signal));
}
