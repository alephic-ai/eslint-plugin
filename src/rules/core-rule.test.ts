import { builtinRules } from 'eslint/use-at-your-own-risk'
import { describe, expect, it } from 'vitest'

import { coreRule } from './core-rule.ts'

describe('coreRule', () => {
  it.each(['no-restricted-syntax', 'no-undef-init'])(
    "exports ESLint's own %s",
    (name) => {
      const core = builtinRules.get(name)
      const exported = coreRule(name)
      // Compared by reference, not called: `create` is ESLint's own function.
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(exported.create).toBe(core?.create)
      expect(exported.meta?.schema).toBe(core?.meta?.schema)
    },
  )

  it('throws, naming the rule and the ESLint version, for a missing rule', () => {
    expect(() => coreRule('no-such-rule')).toThrow(
      /ESLint \d+\.\d+\.\d+ has no core rule "no-such-rule"/,
    )
  })
})
