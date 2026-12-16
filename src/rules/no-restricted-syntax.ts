import { coreRule } from './core-rule.ts'

// ESLint's core rule, exported unchanged for oxlint, which has no built-in
// version of it.
export const rule = coreRule('no-restricted-syntax')
