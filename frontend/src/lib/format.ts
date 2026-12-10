export function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

/** Converte digitação (só números) em reais: "19850" → 198.5 */
export function parseCurrencyInput(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  return Number(digits) / 100
}

/** Exibe valor numérico como máscara BRL: 198.5 → "R$ 198,50" */
export function formatCurrencyInput(value: number): string {
  return formatCurrency(Number.isFinite(value) ? value : 0)
}

export function formatDate(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    timeZone: 'UTC',
  }).format(date)
}

export function toDateInputValue(value?: string | Date) {
  const date = value ? new Date(value) : new Date()
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Data em dd/mm/yyyy (UTC). */
export function toBrDateInputValue(value?: string | Date) {
  const [year, month, day] = toDateInputValue(value).split('-')
  return `${day}/${month}/${year}`
}

/** Máscara de digitação dd/mm/yyyy. */
export function formatDateInput(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

/** Converte dd/mm/yyyy em ISO (meio-dia UTC) ou null se inválida. */
export function parseBrDateToIso(brDate: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(brDate.trim())
  if (!match) return null

  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return date.toISOString()
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
