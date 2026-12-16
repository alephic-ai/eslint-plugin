import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'

import { rule } from './no-undef-init.ts'

// ESLint's RuleTester: @typescript-eslint/rule-tester only accepts TSESLint
// rule modules, and this rule is ESLint's own.
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester()

ruleTester.run('no-undef-init', rule, {
  invalid: [
    {
      code: 'let x = undefined',
      errors: [{ messageId: 'unnecessaryUndefinedInit' }],
      name: 'let initialized to undefined is fixed',
      output: 'let x',
    },
  ],
  valid: [],
})
