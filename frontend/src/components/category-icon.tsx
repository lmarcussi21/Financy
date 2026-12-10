import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  Dumbbell,
  Gift,
  HeartPulse,
  Home,
  PawPrint,
  PiggyBank,
  Receipt,
  ReceiptText,
  ShoppingBasket,
  ShoppingCart,
  Tag,
  Ticket,
  Utensils,
  Wallet,
  WalletMinimal,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react'

/** Ícones do Figma + aliases de dados antigos. */
const iconMap: Record<string, LucideIcon> = {
  BriefcaseBusiness,
  CarFront,
  HeartPulse,
  PiggyBank,
  ShoppingCart,
  Ticket,
  ShoppingBasket,
  Utensils,
  PawPrint,
  Home,
  Gift,
  Dumbbell,
  BookOpen,
  BaggageClaim,
  WalletMinimal,
  ReceiptText,
  Receipt: ReceiptText,
  Wallet: WalletMinimal,
  Briefcase: BriefcaseBusiness,
  Car: CarFront,
  ShoppingBag: ShoppingBasket,
}

export function CategoryIcon({
  name,
  className,
  size = 16,
  strokeWidth = 1.75,
  ...props
}: {
  name: string
  className?: string
  size?: number
  strokeWidth?: number
} & Omit<LucideProps, 'ref'>) {
  const Icon = iconMap[name] ?? Tag
  return (
    <Icon
      className={className}
      size={size}
      strokeWidth={strokeWidth}
      {...props}
    />
  )
}
