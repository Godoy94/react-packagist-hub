import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Star, X } from "lucide-react";
import { fetchPackageDetail } from "../services/packagistApi";
import type { PackageDetail } from "../types/packagist";
import { composerRequire, formatCompact, formatDate, formatInt } from "../utils/format";

interface Props {
  name: string;
  favorite: boolean;
  copied: string | null;
  onClose: () => void;
  onToggleFavorite: (name: string) => void;
  onCopy: (text: string, id: string) => void;
}

type DetailState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; detail: PackageDetail };

export function PackageDetailModal({ name, favorite, copied, onClose, onToggleFavorite, onCopy }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<DetailState>({ status: "loading" });
  const [dev, setDev] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchPackageDetail(name, controller.signal)
      .then((detail) => {
        if (!controller.signal.aborted) setState({ status: "success", detail });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", error: err instanceof Error ? err.message : "Erro ao carregar o pacote." });
      });
    return () => controller.abort();
  }, [name, attempt]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const cmd = composerRequire(name, dev);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-head">
          <h2 id="detail-title">{name}</h2>
          <div className="modal-actions">
            <button
              type="button"
              className={"icon-btn star " + (favorite ? "star-on" : "")}
              aria-pressed={favorite}
              aria-label={(favorite ? "Remover " : "Salvar ") + name + (favorite ? " dos favoritos" : " nos favoritos")}
              onClick={() => onToggleFavorite(name)}
            >
              <Star size={18} aria-hidden="true" fill={favorite ? "currentColor" : "none"} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar detalhes">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {state.status === "loading" && (
          <div role="status" aria-label="Carregando detalhes do pacote" className="modal-loading">
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        )}
        {state.status === "error" && (
          <div className="state-box state-error" role="alert">
            <p>{state.error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setState({ status: "loading" });
                setAttempt((a) => a + 1);
              }}
            >
              Tentar novamente
            </button>
          </div>
        )}
        {state.status === "success" && <DetailBody detail={state.detail} />}

        <div className="require-box">
          <code>{cmd}</code>
          <label className="dev-toggle">
            <input type="checkbox" checked={dev} onChange={(e) => setDev(e.target.checked)} /> como dependência de desenvolvimento
          </label>
          <button type="button" className="btn btn-primary btn-small" onClick={() => onCopy(cmd, "detail-cmd")}>
            {copied === "detail-cmd" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied === "detail-cmd" ? "Copiado!" : "Copiar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailBody({ detail }: { detail: PackageDetail }) {
  const stable = detail.versions.filter((v) => !v.dev);
  return (
    <div className="detail-body">
      <p className="pkg-desc">{detail.description}</p>
      <div className="detail-stats">
        <div>
          <dt>Downloads</dt>
          <dd>{formatInt(detail.downloads)}</dd>
        </div>
        <div>
          <dt>Mensais</dt>
          <dd>{detail.monthlyDownloads === null ? "—" : formatCompact(detail.monthlyDownloads)}</dd>
        </div>
        <div>
          <dt>Favoritos</dt>
          <dd>{formatInt(detail.favers)}</dd>
        </div>
        <div>
          <dt>Dependentes</dt>
          <dd>{detail.dependents === null ? "—" : formatInt(detail.dependents)}</dd>
        </div>
        <div>
          <dt>Estrelas GitHub</dt>
          <dd>{detail.githubStars === null ? "—" : formatInt(detail.githubStars)}</dd>
        </div>
        <div>
          <dt>Última estável</dt>
          <dd>{detail.latestStable?.version ?? "—"}</dd>
        </div>
      </div>
      <dl className="detail-meta">
        <div>
          <dt>Licença</dt>
          <dd>{detail.latestStable?.license.join(", ") || "—"}</dd>
        </div>
        <div>
          <dt>PHP requerido</dt>
          <dd>{detail.latestStable?.phpRequirement ?? "—"}</dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>{detail.type ?? "—"}</dd>
        </div>
        <div>
          <dt>Criado em</dt>
          <dd>{formatDate(detail.createdAt)}</dd>
        </div>
        <div>
          <dt>Mantenedores</dt>
          <dd>{detail.maintainers.join(", ") || "—"}</dd>
        </div>
      </dl>
      {detail.keywords.length > 0 && (
        <ul className="keywords" aria-label="Palavras-chave">
          {detail.keywords.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      )}
      <div className="links">
        <a href={detail.url} target="_blank" rel="noreferrer">
          Packagist <ExternalLink size={13} aria-hidden="true" />
        </a>
        {detail.repository && (
          <a href={detail.repository} target="_blank" rel="noreferrer">
            Repositório <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
        {detail.homepage && detail.homepage !== detail.repository && (
          <a href={detail.homepage} target="_blank" rel="noreferrer">
            Site oficial <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
      </div>
      <h3>Versões recentes</h3>
      {stable.length === 0 ? (
        <p className="muted" role="status">
          Nenhuma versão estável publicada.
        </p>
      ) : (
        <div className="table-wrap">
          <table className="versions">
            <thead>
              <tr>
                <th scope="col">Versão</th>
                <th scope="col">Publicada</th>
                <th scope="col">Licença</th>
                <th scope="col">PHP</th>
              </tr>
            </thead>
            <tbody>
              {stable.slice(0, 8).map((v) => (
                <tr key={v.version}>
                  <th scope="row">{v.version}</th>
                  <td>{formatDate(v.time)}</td>
                  <td>{v.license.join(", ") || "—"}</td>
                  <td>{v.phpRequirement ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
