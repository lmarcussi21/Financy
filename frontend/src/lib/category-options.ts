/** Cores do seletor "Nova categoria" (Figma), da esquerda para a direita. */
export const CATEGORY_COLORS = [
  'green',
  'blue',
  'purple',
  'pink',
  'red',
  'orange',
  'yellow',
] as const

export type CategoryColor = (typeof CATEGORY_COLORS)[number] | 'gray'

/**
 * Ícones do picker "Nova categoria" (Figma), na ordem do grid 2×8.
 * Lucide: https://lucide.dev/icons/
 */
export const CATEGORY_ICONS = [
  'BriefcaseBusiness',
  'CarFront',
  'HeartPulse',
  'PiggyBank',
  'ShoppingCart',
  'Ticket',
  'ShoppingBasket',
  'Utensils',
  'PawPrint',
  'Home',
  'Gift',
  'Dumbbell',
  'BookOpen',
  'BaggageClaim',
  'WalletMinimal',
  'ReceiptText',
] as const

export type CategoryIconName = (typeof CATEGORY_ICONS)[number]

export const categoryColorClasses: Record<
  CategoryColor,
  { bg: string; text: string; soft: string; swatch: string; border: string }
> = {
  green: {
    bg: 'bg-green-light',
    text: 'text-green-dark',
    soft: 'bg-green-light text-green-dark',
    swatch: 'bg-green-base',
    border: 'border-green-base',
  },
  blue: {
    bg: 'bg-blue-light',
    text: 'text-blue-dark',
    soft: 'bg-blue-light text-blue-dark',
    swatch: 'bg-blue-base',
    border: 'border-blue-base',
  },
  purple: {
    bg: 'bg-purple-light',
    text: 'text-purple-dark',
    soft: 'bg-purple-light text-purple-dark',
    swatch: 'bg-purple-base',
    border: 'border-purple-base',
  },
  pink: {
    bg: 'bg-pink-light',
    text: 'text-pink-dark',
    soft: 'bg-pink-light text-pink-dark',
    swatch: 'bg-pink-base',
    border: 'border-pink-base',
  },
  red: {
    bg: 'bg-red-light',
    text: 'text-red-dark',
    soft: 'bg-red-light text-red-dark',
    swatch: 'bg-red-base',
    border: 'border-red-base',
  },
  orange: {
    bg: 'bg-orange-light',
    text: 'text-orange-dark',
    soft: 'bg-orange-light text-orange-dark',
    swatch: 'bg-orange-base',
    border: 'border-orange-base',
  },
  yellow: {
    bg: 'bg-yellow-light',
    text: 'text-yellow-dark',
    soft: 'bg-yellow-light text-yellow-dark',
    swatch: 'bg-yellow-base',
    border: 'border-yellow-base',
  },
  gray: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    soft: 'bg-gray-100 text-gray-800',
    swatch: 'bg-gray-500',
    border: 'border-gray-500',
  },
}

export function getCategoryPalette(color: string) {
  return (
    categoryColorClasses[color as CategoryColor] ?? categoryColorClasses.blue
  )
}
