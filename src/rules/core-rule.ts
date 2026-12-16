import { Linter, type Rule } from 'eslint'
import { builtinRules } from 'eslint/use-at-your-own-risk'

import { docsUrl } from './create-rule.ts'

/**
 * Re-exports one of ESLint's core rules, taken from the consumer's installed
 * ESLint, so oxlint (which can load plugin rules but not core rules) can run
 * it. The rule's schema, messages, fixer and `create` stay ESLint's own; only
 * `meta.docs.url` points to this repo's docs page. The copy is shallow so the
 * object ESLint itself uses is never mutated.
 */
export function coreRule(name: string): Rule.RuleModule {
  const rule = builtinRules.get(name)
  if (!rule) {
    throw new Error(
      `@alephic/eslint-plugin: ESLint ${Linter.version} has no core rule "${name}" in eslint/use-at-your-own-risk, so the plugin cannot export it.`,
    )
  }
  return {
    ...rule,
    meta: {
      ...rule.meta,
      docs: { ...rule.meta?.docs, url: docsUrl(name) },
    },
  }
}
