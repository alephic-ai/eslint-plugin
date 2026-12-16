# @alephic/no-undef-init

📝 Disallow initializing variables to `undefined`.

🚫 This rule is _disabled_ in the ✅ `recommended` config.

🔧 This rule is automatically fixable by the [`--fix` CLI option](https://eslint.org/docs/latest/user-guide/command-line-interface#--fix).

<!-- end auto-generated rule header -->

This is ESLint's core
[`no-undef-init`](https://eslint.org/docs/latest/rules/no-undef-init) rule, exported
unchanged so [oxlint](https://oxc.rs/docs/guide/usage/linter.html) can run it.
oxlint has no built-in version of this rule, and it can load rules from ESLint
plugins but not ESLint's core rules. The rule object comes from your installed
`eslint` package, so its options, messages and behavior are exactly ESLint's.

It reports `let x = undefined` and auto-fixes it to `let x`. It doesn't
report `const x = undefined`.

See [ESLint's documentation](https://eslint.org/docs/latest/rules/no-undef-init)
for options and examples.

## oxlint

```ts
// oxlint.config.ts
import { defineConfig } from 'oxlint'

export default defineConfig({
  jsPlugins: [{ name: '@alephic-ai', specifier: '@alephic/eslint-plugin' }],
  rules: {
    '@alephic-ai/no-undef-init': 'error',
  },
})
```

## ESLint

In ESLint, use the core rule `no-undef-init` directly instead of this export.
