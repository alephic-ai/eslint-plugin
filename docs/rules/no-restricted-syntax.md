# @alephic/no-restricted-syntax

📝 Disallow specified syntax.

🚫 This rule is _disabled_ in the ✅ `recommended` config.

<!-- end auto-generated rule header -->

This is ESLint's core
[`no-restricted-syntax`](https://eslint.org/docs/latest/rules/no-restricted-syntax) rule, exported
unchanged so [oxlint](https://oxc.rs/docs/guide/usage/linter.html) can run it.
oxlint has no built-in version of this rule, and it can load rules from ESLint
plugins but not ESLint's core rules. The rule object comes from your installed
`eslint` package, so its options, messages and behavior are exactly ESLint's.

## Options

The options are ESLint's: a list of AST selectors, each a string or an object
with a `selector` and a custom `message`. Without options the rule reports
nothing. See
[ESLint's documentation](https://eslint.org/docs/latest/rules/no-restricted-syntax#options)
for details and examples.

## oxlint

```ts
// oxlint.config.ts
import { defineConfig } from 'oxlint'

export default defineConfig({
  jsPlugins: [{ name: '@alephic-ai', specifier: '@alephic/eslint-plugin' }],
  rules: {
    '@alephic-ai/no-restricted-syntax': [
      'error',
      {
        message: 'Call the auth wrapper instead of auth.api.getSession',
        selector:
          "CallExpression[callee.object.object.name='auth'][callee.object.property.name='api'][callee.property.name='getSession']",
      },
    ],
  },
})
```

## ESLint

In ESLint, use the core rule `no-restricted-syntax` directly instead of this export.
