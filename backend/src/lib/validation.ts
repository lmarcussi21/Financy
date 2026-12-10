import { badRequest } from './errors.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CATEGORY_COLORS = new Set([
  'blue',
  'purple',
  'pink',
  'red',
  'orange',
  'yellow',
  'green',
  'gray',
])

export function validateEmail(email: string) {
  if (!EMAIL_REGEX.test(email.trim())) {
    throw badRequest('E-mail inválido')
  }
}

export function validatePassword(password: string) {
  if (password.length < 8) {
    throw badRequest('A senha deve ter no mínimo 8 caracteres')
  }
}

export function validateName(name: string) {
  if (name.trim().length < 2) {
    throw badRequest('O nome deve ter no mínimo 2 caracteres')
  }
}

export function validateAmount(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw badRequest('O valor deve ser maior que zero')
  }
}

export function validateCategoryColor(color: string) {
  if (!CATEGORY_COLORS.has(color)) {
    throw badRequest('Cor de categoria inválida')
  }
}

export function validateCategoryTitle(title: string) {
  if (title.trim().length < 1) {
    throw badRequest('O título da categoria é obrigatório')
  }
}
