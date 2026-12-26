import { useMemo, useState } from "react";
import { Boxes, Search, Star, X } from "lucide-react";
import { PackageCard } from "./components/PackageCard";
import { PackageDetailModal } from "./components/PackageDetailModal";
import { EmptyFavorites, EmptyState, ErrorState, LoadingGrid } from "./components/StatusViews";
import { useCopy } from "./hooks/useCopy";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { usePackageSearch } from "./hooks/usePackageSearch";
import type { PackageSummary, SortOption, ViewMode } from "./types/packagist";
import { filterByVendor, formatInt, isSummaryArray, sortPackages, topVendors } from "./utils/format";

export const FAVORITES_KEY = "packagist-hub:favorites";

const SUGGESTIONS = ["laravel", "symfony", "guzzle", "phpunit", "monolog", "doctrine"];

const SORTS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevância" },
  { value: "downloads", label: "Mais baixados" },
  { value: "favers", label: "Mais favoritados" },
  { value: "name", label: "Nome (A–Z)" },
];

export function App() {
  const [input, setInput] = useState("");
  const query = useDebouncedValue(input.trim(), 400);
  const [sort, setSort] = useState<SortOption>("relevance");
  const [vendor, setVendor] = useState("");
  const [view, setView] = useState<ViewMode>("search");
  const [selected, setSelected] = useState<string | null>(null);
  const [favorites, setFavorites] = useLocalStorage<PackageSummary[]>(FAVORITES_KEY, [], isSummaryArray);
  const { copied, copy } = useCopy();
  const search = usePackageSearch(query);

  const source = view === "favorites" ? favorites : search.packages;
  const vendors = useMemo(() => topVendors(source), [source]);
  const visible = useMemo(() => sortPackages(filterByVendor(source, vendor), sort), [source, vendor, sort]);
  const favoriteNames = useMemo(() => new Set(favorites.map((f) => f.name)), [favorites]);

  const toggleFavorite = (pkg: PackageSummary) => {
    setFavorites((prev) => (prev.some((f) => f.name === pkg.name) ? prev.filter((f) => f.name !== pkg.name) : [pkg, ...prev]));
  };

  const toggleFavoriteByName = (name: string) => {
    const known = search.packages.find((p) => p.name === name) ?? favorites.find((p) => p.name === name);
    if (known) toggleFavorite(known);
  };

  const resetSearch = () => {
    setInput("");
    setVendor("");
    setView("search");
  };

  const showRank = sort === "downloads" || sort === "favers";

  return (
    <div className="app">
      <header className="hero">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">
            <Boxes size={26} />
          </span>
          <div>
            <h1>Packagist Hub</h1>
            <p>Explorador de pacotes PHP/Composer no Packagist</p>
          </div>
        </div>
        <nav className="tabs" aria-label="Visualização">
          <button type="button" className={view === "search" ? "active" : ""} aria-pressed={view === "search"} onClick={() => setView("search")}>
            <Search size={16} aria-hidden="true" /> Explorar
          </button>
          <button
            type="button"
            className={view === "favorites" ? "active" : ""}
            aria-pressed={view === "favorites"}
            onClick={() => setView("favorites")}
          >
            <Star size={16} aria-hidden="true" /> Favoritos ({favorites.length})
          </button>
        </nav>
      </header>

      <section className="toolbar" aria-label="Busca e filtros">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setView("search");
            }}
            placeholder="Buscar pacotes, ex.: laravel, guzzlehttp/guzzle…"
            aria-label="Buscar pacotes"
          />
          {input && (
            <button type="button" className="icon-btn" aria-label="Limpar busca" onClick={() => setInput("")}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <label className="sort">
          Ordenar por
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="suggestions" aria-label="Buscas sugeridas">
        <span className="muted small">Sugestões:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className={"chip " + (query === s ? "chip-active" : "")}
            onClick={() => {
              setInput(s);
              setView("search");
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <main className="layout">
        <aside className="card vendors" aria-labelledby="vendors-title">
          <h2 id="vendors-title">Fornecedores</h2>
          {vendors.length === 0 ? (
            <p className="muted small">Nenhum fornecedor para exibir.</p>
          ) : (
            <ul>
              <li>
                <button type="button" className={vendor === "" ? "active" : ""} aria-pressed={vendor === ""} onClick={() => setVendor("")}>
                  Todos <span>{source.length}</span>
                </button>
              </li>
              {vendors.map((v) => (
                <li key={v.vendor}>
                  <button
                    type="button"
                    className={vendor === v.vendor ? "active" : ""}
                    aria-pressed={vendor === v.vendor}
                    onClick={() => setVendor(v.vendor)}
                  >
                    {v.vendor} <span>{v.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="side-stats">
            <h3>Resumo</h3>
            <p>
              <strong>{formatInt(source.reduce((a, p) => a + p.downloads, 0))}</strong>
              <span>downloads somados</span>
            </p>
            <p>
              <strong>{formatInt(source.reduce((a, p) => a + p.favers, 0))}</strong>
              <span>favoritos somados</span>
            </p>
          </div>
        </aside>

        <section className="results" aria-live="polite">
          <div className="section-head">
            <h2>
              {view === "favorites"
                ? "Seus pacotes favoritos"
                : query
                  ? "Resultados para “" + query + "”"
                  : "Pacotes mais populares"}
            </h2>
            {(view === "favorites" || search.status === "success") && (
              <p className="muted small">
                {view === "favorites"
                  ? visible.length + " favorito(s)"
                  : query
                    ? visible.length + " exibidos de " + formatInt(search.total) + " encontrados"
                    : visible.length + " pacotes populares"}
              </p>
            )}
          </div>

          {view === "search" && search.status === "loading" && <LoadingGrid />}
          {view === "search" && search.status === "error" && <ErrorState message={search.error} onRetry={search.retry} />}
          {view === "favorites" && favorites.length === 0 && <EmptyFavorites onBrowse={() => setView("search")} />}
          {((view === "search" && search.status === "success") || (view === "favorites" && favorites.length > 0)) &&
            (visible.length === 0 ? (
              view === "favorites" ? (
                <div className="state-box" role="status">
                  <p>Nenhum favorito deste fornecedor.</p>
                  <button type="button" className="btn btn-ghost" onClick={() => setVendor("")}>
                    Mostrar todos
                  </button>
                </div>
              ) : (
                <EmptyState query={query} onReset={resetSearch} />
              )
            ) : (
              <>
                <div className="pkg-grid">
                  {visible.map((pkg, i) => (
                    <PackageCard
                      key={pkg.name}
                      pkg={pkg}
                      rank={showRank ? i + 1 : undefined}
                      favorite={favoriteNames.has(pkg.name)}
                      copied={copied}
                      onToggleFavorite={toggleFavorite}
                      onOpen={setSelected}
                      onCopy={copy}
                    />
                  ))}
                </div>
                {view === "search" && search.hasMore && query && !vendor && (
                  <div className="load-more">
                    <button type="button" className="btn btn-ghost" onClick={search.loadMore} disabled={search.loadingMore}>
                      {search.loadingMore ? "Carregando…" : "Carregar mais"}
                    </button>
                  </div>
                )}
              </>
            ))}
        </section>
      </main>

      {selected && (
        <PackageDetailModal
          key={selected}
          name={selected}
          favorite={favoriteNames.has(selected)}
          copied={copied}
          onClose={() => setSelected(null)}
          onToggleFavorite={toggleFavoriteByName}
          onCopy={copy}
        />
      )}

      <footer className="footer">
        <p>
          Dados públicos da{" "}
          <a href="https://packagist.org/apidoc" target="_blank" rel="noreferrer">
            API do Packagist
          </a>{" "}
          (sem chave). Favoritos ficam salvos apenas neste navegador.
        </p>
      </footer>
    </div>
  );
}
