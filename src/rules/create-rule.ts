import { ESLintUtils } from '@typescript-eslint/utils'

export const docsUrl = (name: string) =>
  `https://github.com/alephic-ai/eslint-plugin/blob/main/docs/rules/${name}.md`

export const createRule = ESLintUtils.RuleCreator(docsUrl)
