import { Link } from 'react-router-dom'
import logoMark from '@/assets/financy-logo.svg'
import wordmark from '@/assets/financy-wordmark.svg'
import { cn } from '@/lib/utils'

export function Logo({
  className,
  to = '/',
  showWordmark = true,
}: {
  className?: string
  to?: string
  showWordmark?: boolean
}) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)}>
      <img
        src={logoMark}
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 shrink-0"
      />
      {showWordmark ? (
        <img
          src={wordmark}
          alt="FINANCY"
          width={92}
          height={21}
          className="h-[18px] w-auto select-none md:h-[21px]"
        />
      ) : null}
    </Link>
  )
}
