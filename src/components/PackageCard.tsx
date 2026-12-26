import { Check, Copy, Download, Star } from "lucide-react";
import type { PackageSummary } from "../types/packagist";
import { composerRequire, formatCompact } from "../utils/format";

interface Props {
  pkg: PackageSummary;
  rank?: number;
  favorite: boolean;
  copied: string | null;
  onToggleFavorite: (pkg: PackageSummary) => void;
  onOpen: (name: string) => void;
  onCopy: (text: string, id: string) => void;
}

export function PackageCard({ pkg, rank, favorite, copied, onToggleFavorite, onOpen, onCopy }: Props) {
  const cmd = composerRequire(pkg.name);
  const copyId = "card-" + pkg.name;
  return (
    <article className="pkg-card" aria-label={"Pacote " + pkg.name}>
      <header>
        {rank !== undefined && <span className="rank">#{rank}</span>}
        <button type="button" className="pkg-name" onClick={() => onOpen(pkg.name)}>
          <span className="vendor">{pkg.vendor}</span>/{pkg.name.split("/")[1]}
        </button>
        <button
          type="button"
          className={"icon-btn star " + (favorite ? "star-on" : "")}
          aria-pressed={favorite}
          aria-label={(favorite ? "Remover " : "Salvar ") + pkg.name + (favorite ? " dos favoritos" : " nos favoritos")}
          onClick={() => onToggleFavorite(pkg)}
        >
          <Star size={18} aria-hidden="true" fill={favorite ? "currentColor" : "none"} />
        </button>
      </header>
      <p className="pkg-desc">{pkg.description}</p>
      <dl className="pkg-stats">
        <div>
          <dt>
            <Download size={14} aria-hidden="true" /> Downloads
          </dt>
          <dd title={pkg.downloads.toLocaleString("pt-BR")}>{formatCompact(pkg.downloads)}</dd>
        </div>
        <div>
          <dt>
            <Star size={14} aria-hidden="true" /> Favoritos
          </dt>
          <dd>{formatCompact(pkg.favers)}</dd>
        </div>
      </dl>
      <footer>
        <code className="cmd" title={cmd}>
          {cmd}
        </code>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onCopy(cmd, copyId)}
          aria-label={"Copiar comando composer require de " + pkg.name}
        >
          {copied === copyId ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        </button>
        <button type="button" className="btn btn-small" onClick={() => onOpen(pkg.name)} aria-label={"Ver detalhes de " + pkg.name}>
          Detalhes
        </button>
      </footer>
    </article>
  );
}
