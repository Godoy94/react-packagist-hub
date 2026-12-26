import { AlertTriangle, PackageSearch, RefreshCw, Star } from "lucide-react";

export function LoadingGrid() {
  return (
    <div className="pkg-grid" role="status" aria-live="polite" aria-label="Carregando pacotes">
      <span className="sr-only">Carregando pacotes…</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="pkg-card skeleton" aria-hidden="true">
          <div className="skeleton-line short" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={40} aria-hidden="true" />
      <h2>Não foi possível carregar os pacotes</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="state-box" role="status">
      <PackageSearch size={36} aria-hidden="true" />
      <h2>Nenhum pacote encontrado</h2>
      <p>{query ? "Não encontramos pacotes para “" + query + "”." : "Nenhum pacote retornado pelo Packagist."}</p>
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Ver pacotes populares
      </button>
    </div>
  );
}

export function EmptyFavorites({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="state-box" role="status">
      <Star size={36} aria-hidden="true" />
      <h2>Nenhum favorito ainda</h2>
      <p>Clique na estrela de um pacote para salvá-lo aqui.</p>
      <button type="button" className="btn btn-ghost" onClick={onBrowse}>
        Explorar pacotes
      </button>
    </div>
  );
}
