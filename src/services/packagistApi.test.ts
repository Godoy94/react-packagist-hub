import { describe, expect, it, vi } from "vitest";
import { RAW_DETAIL, RAW_POPULAR, RAW_SEARCH } from "../test/fixtures";
import {
  ApiError,
  buildDetailUrl,
  buildSearchUrl,
  compareVersionsDesc,
  fetchPackageDetail,
  fetchPopular,
  isDevVersion,
  normalizeDetail,
  normalizeSummary,
  searchPackages,
} from "./packagistApi";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("packagistApi", () => {
  it("monta URLs de busca, populares e detalhes", () => {
    expect(buildSearchUrl(" laravel ", 2)).toBe("https://packagist.org/search.json?q=laravel&page=2");
    expect(buildDetailUrl("laravel/framework")).toBe("https://packagist.org/packages/laravel/framework.json");
  });

  it("normaliza resumo e extrai o fornecedor", () => {
    const s = normalizeSummary({ name: "spatie/laravel-permission" });
    expect(s?.vendor).toBe("spatie");
    expect(s?.description).toBe("Sem descrição.");
    expect(normalizeSummary({ name: "invalido" })).toBeNull();
  });

  it("usa populares quando a busca está vazia", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(RAW_POPULAR));
    vi.stubGlobal("fetch", fetchMock);
    const res = await searchPackages("  ");
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://packagist.org/explore/popular.json");
    expect(res.packages).toHaveLength(3);
    expect(res.hasMore).toBe(false);
  });

  it("busca pacotes e indica próxima página", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(RAW_SEARCH)));
    const res = await searchPackages("laravel");
    expect(res.total).toBe(98_873);
    expect(res.hasMore).toBe(true);
    expect(res.packages[0].repository).toBe("https://github.com/laravel/framework");
  });

  it("busca populares diretamente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(RAW_POPULAR)));
    expect((await fetchPopular()).packages[0].name).toBe("symfony/deprecation-contracts");
  });

  it("identifica versões dev e compara versões", () => {
    expect(isDevVersion("13.x-dev")).toBe(true);
    expect(isDevVersion("dev-master")).toBe(true);
    expect(isDevVersion("v13.49.0")).toBe(false);
    expect(compareVersionsDesc("v13.9.0", "v13.49.0")).toBeGreaterThan(0);
  });

  it("normaliza detalhes com versões estáveis primeiro", () => {
    const d = normalizeDetail(RAW_DETAIL);
    expect(d.latestStable?.version).toBe("v13.49.0");
    expect(d.versions[d.versions.length - 1].dev).toBe(true);
    expect(d.latestStable?.phpRequirement).toBe("^8.3");
    expect(d.maintainers).toEqual(["taylorotwell"]);
    expect(d.monthlyDownloads).toBe(33_837_365);
    expect(d.keywords).toEqual(["framework", "laravel"]);
  });

  it("rejeita detalhes sem pacote", () => {
    expect(() => normalizeDetail({})).toThrow(ApiError);
  });

  it("busca detalhes e trata 404", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(RAW_DETAIL)));
    expect((await fetchPackageDetail("laravel/framework")).githubStars).toBe(35_432);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 404)));
    await expect(fetchPackageDetail("foo/bar")).rejects.toThrow("não encontrado");
  });

  it("trata erros HTTP, de rede e JSON inválido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    await expect(searchPackages("x")).rejects.toThrow("erro 500");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(searchPackages("x")).rejects.toBeInstanceOf(ApiError);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 200 })));
    await expect(searchPackages("x")).rejects.toThrow("Resposta inválida");
  });
});
