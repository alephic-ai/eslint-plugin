import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'

import { rule } from './no-restricted-syntax.ts'

// ESLint's RuleTester: @typescript-eslint/rule-tester only accepts TSESLint
// rule modules, and this rule is ESLint's own.
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester()

ruleTester.run('no-restricted-syntax', rule, {
  invalid: [
    {
      code: 'const tty = process.stdout.isTTY',
      errors: [{ message: 'No TTY checks here' }],
      name: 'selector with a custom message',
      options: [
        {
          message: 'No TTY checks here',
          selector:
            "MemberExpression[property.name='isTTY'][object.object.name='process']",
        },
      ],
    },
  ],
  valid: [],
})
