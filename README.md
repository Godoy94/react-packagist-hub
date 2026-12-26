# Packagist Hub

Explorador de **pacotes PHP/Composer no Packagist** desenvolvido em **React 19.3.1** e **TypeScript**, consumindo a **API pública do Packagist** — sem necessidade de chave de API ou credenciais.

![Captura de tela do Packagist Hub](docs/screenshot.png)

## Funcionalidades

- **Pacotes populares** ao abrir e **busca com debounce** por nome de pacote ou fornecedor, com botão **Carregar mais** para paginar os resultados.
- **Ranking** por downloads ou favoritos (posições #1, #2, …) e ordenação por relevância, mais baixados, mais favoritados e nome (A–Z).
- **Filtro por fornecedor** (vendor) com contagem e **resumo** de downloads e favoritos somados.
- **Cards de pacotes** com descrição, downloads, favoritos e o comando `composer require` copiável.
- **Modal de detalhes**: downloads totais, mensais, favoritos, dependentes, estrelas do GitHub, licença, versão de PHP requerida, mantenedores, palavras-chave, links e **histórico de versões**; permite copiar `composer require` ou `composer require --dev`.
- **Favoritos** salvos no `localStorage`, com aba dedicada.
- **Estados completos**: carregamento com skeletons, erro com botão de nova tentativa (na lista e nos detalhes) e estados vazios (busca sem resultados e favoritos vazios).

## API Pública Consumida

- **Packagist API (sem chave)**:
  - Busca: `https://packagist.org/search.json?q={termo}&page={n}`
  - Populares: `https://packagist.org/explore/popular.json`
  - Detalhes: `https://packagist.org/packages/{vendor}/{pacote}.json`

> Observação: o endpoint de metadados `https://repo.packagist.org/p2/{vendor}/{pacote}.json` não envia cabeçalhos CORS e por isso não pode ser chamado diretamente pelo navegador. Os detalhes usam o endpoint equivalente `https://packagist.org/packages/{vendor}/{pacote}.json`, que é público, sem chave e liberado para CORS.

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest 5** + **Testing Library** + **jsdom** (32 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # PackageCard, PackageDetailModal e estados
├── hooks/           # usePackageSearch, useDebouncedValue, useCopy e useLocalStorage
├── services/        # Cliente HTTP da API do Packagist e normalização
├── types/           # Tipagens de pacotes, versões e ordenação
├── utils/           # Ordenação, filtros por fornecedor, comandos Composer e formatação pt-BR
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados fornecidos pela [API do Packagist](https://packagist.org/apidoc).
