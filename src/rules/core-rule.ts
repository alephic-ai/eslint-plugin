import type { ESLintRules } from 'eslint/rules'

import { Linter, type Rule } from 'eslint'
import { builtinRules } from 'eslint/use-at-your-own-risk'

import { docsUrl } from './create-rule.ts'

// ESLintRules extends Linter.RulesRecord, whose string index signature would
// make `keyof` plain `string`; dropping it leaves the core rule names. The
// names come from this repo's ESLint, so the runtime check below still
// guards against an older or newer ESLint installed by the consumer.
type CoreRuleName = keyof {
  [K in keyof ESLintRules as string extends K ? never : K]: unknown
}

/**
 * Re-exports one of ESLint's core rules, taken from the consumer's installed
 * ESLint, so oxlint (which can load plugin rules but not core rules) can run
 * it. The rule's schema, messages, fixer and `create` stay ESLint's own; only
 * `meta.docs.url` points to this repo's docs page. The copy is shallow so the
 * object ESLint itself uses is never mutated.
 */
export function coreRule(name: CoreRuleName): Rule.RuleModule {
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
