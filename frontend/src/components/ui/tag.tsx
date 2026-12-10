import { getCategoryPalette } from '@/lib/category-options'
import { cn } from '@/lib/utils'

type TagProps = {
  label: string
  color?: string
  className?: string
}

export function Tag({ label, color = 'blue', className }: TagProps) {
  const palette = getCategoryPalette(color)

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        palette.soft,
        className,
      )}
    >
      {label}
    </span>
  )
}
