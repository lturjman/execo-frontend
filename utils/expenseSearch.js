import { sortExpenses } from './expenseStats'

export function normalizeExpenseText (text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .toLowerCase()
}

export function getExpenseCategories (expenseList) {
  return [...new Set(expenseList.map((expense) => expense.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'fr'))
}

export function filterExpenses (expenseList, query = '', category = '') {
  const tokens = normalizeExpenseText(query).split(' ').filter(Boolean)

  return sortExpenses(expenseList).filter((expense) => {
    if (category && expense.category !== category) return false
    if (tokens.length === 0) return true

    const haystack = normalizeExpenseText(`${expense.name || ''} ${expense.category || ''}`)
    return tokens.every((token) => haystack.includes(token))
  })
}
