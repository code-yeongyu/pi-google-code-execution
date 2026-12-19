# Contributing to pi-google-code-execution

Keep changes small, targeted, and tested.

Before opening a PR, use Node.js 22 (at least 22.19.0) or 24 and Bun 1.5.0:

```bash
npm ci
npm run check
npm test
npm pack --dry-run --ignore-scripts
```

`check` runs TypeScript, Bun's built-in `lint` and `fmt`, and the lint fixtures in `test/check-lint.ts`. Use `npm run lint:fix` for automatic fixes. The `.oxlintrc.json` and `.oxfmtrc.json` files configure Bun directly; no separate linter, formatter, or plugin installation is needed.

Keep `package-lock.json` (npm consumers) and `bun.lock` (CI) in sync with dependency changes. Distribution is via Git. The pack dry run verifies the TypeScript entry point and package contents, not a registry release.

If behavior changes, update `README.md`, `CHANGELOG.md`, and tests.

Tests follow `#given X #when Y #then Z` naming with `// given / // when / // then` body comments.

Do not use `any`, `@ts-ignore`, or `@ts-expect-error`. Validate and narrow unknown data at boundaries.
