import { describe, expect, it } from "vitest";
import type { PackageSummary } from "../types/packagist";
import { composerRequire, filterByVendor, formatCompact, formatDate, isStringArray, isSummaryArray, sortPackages, topVendors } from "./format";

const pkg = (name: string, downloads: number, favers: number): PackageSummary => ({
  name,
  vendor: name.split("/")[0],
  description: "",
  url: "",
  repository: null,
  downloads,
  favers,
});

const list = [pkg("b/two", 10, 50), pkg("a/one", 30, 5), pkg("a/three", 20, 20)];

describe("format", () => {
  it("formata números compactos em pt-BR", () => {
    expect(formatCompact(668_784_274)).toMatch(/668,8\s?mi/);
  });

  it("formata datas e trata valores inválidos", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("não é data")).toBe("—");
    expect(formatDate("2026-12-20T10:00:00+00:00")).toMatch(/2026/);
  });

  it("monta o comando composer require", () => {
    expect(composerRequire("laravel/framework")).toBe("composer require laravel/framework");
    expect(composerRequire("phpunit/phpunit", true)).toBe("composer require --dev phpunit/phpunit");
  });
});

describe("ordenação e filtros", () => {
  it("ordena por downloads, favoritos e nome sem mutar a lista", () => {
    expect(sortPackages(list, "downloads").map((p) => p.name)).toEqual(["a/one", "a/three", "b/two"]);
    expect(sortPackages(list, "favers").map((p) => p.name)).toEqual(["b/two", "a/three", "a/one"]);
    expect(sortPackages(list, "name").map((p) => p.name)).toEqual(["a/one", "a/three", "b/two"]);
    expect(sortPackages(list, "relevance")).toEqual(list);
    expect(list[0].name).toBe("b/two");
  });

  it("filtra por fornecedor", () => {
    expect(filterByVendor(list, "a")).toHaveLength(2);
    expect(filterByVendor(list, "")).toHaveLength(3);
  });

  it("lista os principais fornecedores", () => {
    expect(topVendors(list)).toEqual([
      { vendor: "a", count: 2 },
      { vendor: "b", count: 1 },
    ]);
    expect(topVendors(list, 1)).toHaveLength(1);
  });

  it("valida dados do localStorage", () => {
    expect(isStringArray(["a"])).toBe(true);
    expect(isStringArray([1])).toBe(false);
    expect(isSummaryArray([{ name: "a/b" }])).toBe(true);
    expect(isSummaryArray([{}])).toBe(false);
    expect(isSummaryArray(null)).toBe(false);
  });
});
