export interface PackageSummary {
  name: string;
  vendor: string;
  description: string;
  url: string;
  repository: string | null;
  downloads: number;
  favers: number;
}

export interface SearchResult {
  packages: PackageSummary[];
  total: number;
  hasMore: boolean;
}

export interface PackageVersion {
  version: string;
  time: string | null;
  license: string[];
  phpRequirement: string | null;
  dev: boolean;
}

export interface PackageDetail extends PackageSummary {
  type: string | null;
  githubStars: number | null;
  githubForks: number | null;
  dependents: number | null;
  suggesters: number | null;
  monthlyDownloads: number | null;
  dailyDownloads: number | null;
  maintainers: string[];
  versions: PackageVersion[];
  latestStable: PackageVersion | null;
  keywords: string[];
  homepage: string | null;
  createdAt: string | null;
}

export type SortOption = "relevance" | "downloads" | "favers" | "name";
export type ViewMode = "search" | "favorites";
