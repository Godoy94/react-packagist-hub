export const RAW_POPULAR = {
  packages: [
    { name: "symfony/deprecation-contracts", description: "A generic function and convention to trigger deprecation notices", url: "https://packagist.org/packages/symfony/deprecation-contracts", downloads: 1_079_934_435, favers: 2104 },
    { name: "symfony/polyfill-mbstring", description: "Symfony polyfill for the Mbstring extension", url: "https://packagist.org/packages/symfony/polyfill-mbstring", downloads: 1_050_000_000, favers: 1900 },
    { name: "psr/log", description: "Common interface for logging libraries", url: "https://packagist.org/packages/psr/log", downloads: 900_000_000, favers: 3500 },
  ],
  total: 3,
};

export const RAW_SEARCH = {
  results: [
    { name: "laravel/framework", description: "The Laravel Framework.", url: "https://packagist.org/packages/laravel/framework", repository: "https://github.com/laravel/framework", downloads: 668_784_274, favers: 35_923 },
    { name: "livewire/livewire", description: "A front-end framework for Laravel.", url: "https://packagist.org/packages/livewire/livewire", repository: "https://github.com/livewire/livewire", downloads: 143_821_222, favers: 23_612 },
    { name: "spatie/laravel-permission", description: "Permission handling for Laravel 12 and up", url: "https://packagist.org/packages/spatie/laravel-permission", downloads: 150_636_352, favers: 13_159 },
    { name: "laravel/laravel", description: "The skeleton application for the Laravel framework.", url: "https://packagist.org/packages/laravel/laravel", downloads: 67_530_395, favers: 86_313 },
  ],
  total: 98_873,
  next: "https://packagist.org/search.json?q=laravel&page=2",
};

export const RAW_SEARCH_PAGE_2 = {
  results: [
    { name: "barryvdh/laravel-ide-helper", description: "Laravel IDE Helper", downloads: 120_000_000, favers: 14_000 },
    { name: "laravel/framework", description: "duplicado", downloads: 1, favers: 1 },
  ],
  total: 98_873,
};

export const RAW_EMPTY = { results: [], total: 0 };

export const RAW_DETAIL = {
  package: {
    name: "laravel/framework",
    description: "The Laravel Framework.",
    time: "2013-01-10T21:31:35+00:00",
    maintainers: [{ name: "taylorotwell" }],
    type: "library",
    repository: "https://github.com/laravel/framework",
    github_stars: 35_432,
    github_forks: 12_136,
    dependents: 22_067,
    suggesters: 475,
    downloads: { total: 669_101_506, monthly: 33_837_365, daily: 856_620 },
    favers: 35_923,
    versions: {
      "13.x-dev": { version: "13.x-dev", license: ["MIT"], require: { php: "^8.3" }, keywords: ["framework", "laravel"], homepage: "https://laravel.com", time: "2026-12-23T15:57:23+00:00" },
      "v13.49.0": { version: "v13.49.0", license: ["MIT"], require: { php: "^8.3" }, time: "2026-12-20T10:00:00+00:00" },
      "v13.9.0": { version: "v13.9.0", license: ["MIT"], require: { php: "^8.3" }, time: "2026-10-01T10:00:00+00:00" },
      "v12.40.1": { version: "v12.40.1", license: ["MIT"], require: { php: "^8.2" }, time: "2026-09-01T10:00:00+00:00" },
    },
  },
};
