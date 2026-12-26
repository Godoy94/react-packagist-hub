import { useCallback, useEffect, useState } from "react";
import { searchPackages } from "../services/packagistApi";
import type { PackageSummary } from "../types/packagist";

export type Status = "loading" | "success" | "error";

interface State {
  key: string;
  status: Status;
  packages: PackageSummary[];
  total: number;
  hasMore: boolean;
  error: string;
}

export function usePackageSearch(query: string) {
  const [attempt, setAttempt] = useState(0);
  const [pageState, setPageState] = useState({ query, page: 1 });
  const page = pageState.query === query ? pageState.page : 1;
  const key = JSON.stringify([query, page, attempt]);
  const [state, setState] = useState<State>({ key: "", status: "loading", packages: [], total: 0, hasMore: false, error: "" });
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const [q, p] = JSON.parse(key) as [string, number, number];
    searchPackages(q, p, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setState((prev) => {
          const merged =
            p > 1 && prev.status === "success"
              ? [...prev.packages, ...res.packages.filter((n) => !prev.packages.some((o) => o.name === n.name))]
              : res.packages;
          return { key, status: "success", packages: merged, total: res.total, hasMore: res.hasMore, error: "" };
        });
        setLoadingMore(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoadingMore(false);
        setState({
          key,
          status: "error",
          packages: [],
          total: 0,
          hasMore: false,
          error: err instanceof Error ? err.message : "Erro inesperado ao consultar o Packagist.",
        });
      });
    return () => controller.abort();
  }, [key]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const loadMore = useCallback(() => {
    setLoadingMore(true);
    setPageState({ query, page: page + 1 });
  }, [query, page]);

  const stale = state.key !== key;
  const keepPrevious = stale && page > 1 && state.status === "success";
  return {
    status: stale && !keepPrevious ? ("loading" as Status) : state.status,
    packages: stale && !keepPrevious ? [] : state.packages,
    total: stale && !keepPrevious ? 0 : state.total,
    hasMore: stale ? false : state.hasMore,
    error: stale ? "" : state.error,
    loadingMore: loadingMore || (stale && page > 1),
    retry,
    loadMore,
  };
}
