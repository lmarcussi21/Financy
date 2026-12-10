import { NavLink } from 'react-router-dom'
import { Logo } from '@/components/logo'
import { useAuth } from '@/contexts/auth-context'
import { getInitials } from '@/lib/format'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/transactions', label: 'Transações' },
  { to: '/categories', label: 'Categorias' },
]

export function AppHeader() {
  const { user } = useAuth()

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'border-b-2 pb-1 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-brand-base text-brand-base'
                    : 'border-transparent text-gray-700 hover:text-gray-900',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <NavLink
          to="/profile"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-800"
          title="Perfil"
        >
          {user ? getInitials(user.name) : '?'}
        </NavLink>
      </div>
      <nav className="flex gap-5 overflow-x-auto border-t border-gray-100 px-4 py-2 md:hidden">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                'whitespace-nowrap text-sm font-medium',
                isActive ? 'text-brand-base' : 'text-gray-600',
              )
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
