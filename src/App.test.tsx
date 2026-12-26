import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App, FAVORITES_KEY } from "./App";
import { RAW_DETAIL, RAW_EMPTY, RAW_POPULAR, RAW_SEARCH, RAW_SEARCH_PAGE_2 } from "./test/fixtures";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function mockApi() {
  return vi.fn().mockImplementation((input: string) => {
    const url = String(input);
    if (url.includes("/explore/popular.json")) return Promise.resolve(jsonResponse(RAW_POPULAR));
    if (url.includes("/search.json")) {
      if (url.includes("q=nada")) return Promise.resolve(jsonResponse(RAW_EMPTY));
      if (url.includes("page=2")) return Promise.resolve(jsonResponse(RAW_SEARCH_PAGE_2));
      return Promise.resolve(jsonResponse(RAW_SEARCH));
    }
    if (url.includes("/packages/")) return Promise.resolve(jsonResponse(RAW_DETAIL));
    return Promise.resolve(jsonResponse({}, 404));
  });
}

async function renderLoaded() {
  render(<App />);
  await screen.findByRole("article", { name: "Pacote psr/log" });
}

describe("App Packagist Hub", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", mockApi());
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
  });

  it("mostra carregamento e depois os pacotes populares", async () => {
    render(<App />);
    expect(screen.getByRole("status", { name: "Carregando pacotes" })).toBeInTheDocument();
    expect(await screen.findByRole("article", { name: "Pacote psr/log" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pacotes mais populares" })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("busca pacotes ao digitar", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.type(screen.getByRole("searchbox", { name: "Buscar pacotes" }), "laravel");
    expect(await screen.findByRole("heading", { name: "Resultados para “laravel”" })).toBeInTheDocument();
    expect(await screen.findByRole("article", { name: "Pacote laravel/framework" })).toBeInTheDocument();
    expect(screen.getByText(/4 exibidos de 98.873 encontrados/)).toBeInTheDocument();
  });

  it("busca por sugestão", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "laravel" }));
    expect(await screen.findByRole("article", { name: "Pacote livewire/livewire" })).toBeInTheDocument();
  });

  it("ordena por downloads e mostra ranking", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Ordenar por"), "downloads");
    const articles = screen.getAllByRole("article");
    expect(within(articles[0]).getByText("#1")).toBeInTheDocument();
    expect(articles[0]).toHaveAccessibleName("Pacote symfony/deprecation-contracts");
  });

  it("ordena por favoritos", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Ordenar por"), "favers");
    expect(screen.getAllByRole("article")[0]).toHaveAccessibleName("Pacote psr/log");
  });

  it("filtra por fornecedor", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    const aside = screen.getByRole("heading", { name: "Fornecedores" }).closest("aside")!;
    await user.click(within(aside).getByRole("button", { name: /symfony/ }));
    expect(screen.getAllByRole("article")).toHaveLength(2);
    await user.click(within(aside).getByRole("button", { name: /Todos/ }));
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("copia o comando composer require", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(screen.getByRole("button", { name: "Copiar comando composer require de psr/log" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("composer require psr/log"));
  });

  it("salva e remove favoritos persistidos no localStorage", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Salvar psr/log nos favoritos" }));
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: /Favoritos \(1\)/ }));
    expect(screen.getByRole("heading", { name: "Seus pacotes favoritos" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Pacote psr/log" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remover psr/log dos favoritos" }));
    expect(screen.getByRole("heading", { name: "Nenhum favorito ainda" })).toBeInTheDocument();
  });

  it("mostra favoritos vazios e volta a explorar", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: /Favoritos \(0\)/ }));
    expect(screen.getByRole("heading", { name: "Nenhum favorito ainda" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Explorar pacotes" }));
    expect(await screen.findByRole("article", { name: "Pacote psr/log" })).toBeInTheDocument();
  });

  it("abre detalhes do pacote com versões e comando dev", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de psr/log" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("taylorotwell")).toBeInTheDocument();
    expect(within(dialog).getByText("v13.49.0", { selector: "th" })).toBeInTheDocument();
    expect(within(dialog).getByText("composer require psr/log")).toBeInTheDocument();
    await user.click(within(dialog).getByLabelText(/dependência de desenvolvimento/));
    expect(within(dialog).getByText("composer require --dev psr/log")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("mostra erro nos detalhes e permite tentar novamente", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 404)));
    await user.click(screen.getByRole("button", { name: "Ver detalhes de psr/log" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("não encontrado");
    vi.stubGlobal("fetch", mockApi());
    await user.click(within(dialog).getByRole("button", { name: "Tentar novamente" }));
    expect(await within(dialog).findByText("taylorotwell")).toBeInTheDocument();
  });

  it("carrega mais resultados", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "laravel" }));
    await screen.findByRole("article", { name: "Pacote laravel/framework" });
    await user.click(screen.getByRole("button", { name: "Carregar mais" }));
    expect(await screen.findByRole("article", { name: "Pacote barryvdh/laravel-ide-helper" })).toBeInTheDocument();
    expect(screen.getAllByRole("article", { name: "Pacote laravel/framework" })).toHaveLength(1);
  });

  it("mostra estado vazio e volta aos populares", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.type(screen.getByRole("searchbox", { name: "Buscar pacotes" }), "nada");
    expect(await screen.findByRole("heading", { name: "Nenhum pacote encontrado" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver pacotes populares" }));
    expect(await screen.findByRole("article", { name: "Pacote psr/log" })).toBeInTheDocument();
  });

  it("mostra erro e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("erro 500");
    vi.stubGlobal("fetch", mockApi());
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByRole("article", { name: "Pacote psr/log" })).toBeInTheDocument();
  });

  it("limpa a busca", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    const box = screen.getByRole("searchbox", { name: "Buscar pacotes" });
    await user.type(box, "laravel");
    await user.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(box).toHaveValue("");
    expect(await screen.findByRole("heading", { name: "Pacotes mais populares" })).toBeInTheDocument();
  });
});
