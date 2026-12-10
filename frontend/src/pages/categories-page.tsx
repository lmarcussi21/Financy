import { useMutation, useQuery } from '@apollo/client'
import { ArrowUpDown, Plus, SquarePen, Tag as TagIcon, Trash2 } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { CategoryIcon } from '@/components/category-icon'
import {
  CategoryFormDialog,
  type CategoryFormItem,
} from '@/components/category-form-dialog'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'
import { Tag } from '@/components/ui/tag'
import {
  CATEGORIES_QUERY,
  DASHBOARD_SUMMARY_QUERY,
  DELETE_CATEGORY_MUTATION,
} from '@/graphql/operations'
import { getCategoryPalette } from '@/lib/category-options'
import { cn } from '@/lib/utils'

type CategoryItem = {
  id: string
  title: string
  description?: string | null
  icon: string
  color: string
  transactionCount: number
}

export function CategoriesPage() {
  const { data, loading, error } = useQuery(CATEGORIES_QUERY, {
    fetchPolicy: 'network-only',
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<CategoryFormItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteCategory] = useMutation(DELETE_CATEGORY_MUTATION, {
    refetchQueries: [
      { query: CATEGORIES_QUERY },
      { query: DASHBOARD_SUMMARY_QUERY },
    ],
  })

  const categories: CategoryItem[] = data?.categories ?? []
  const deletingCategory = categories.find((c) => c.id === deletingId)

  const stats = useMemo(() => {
    const totalCategories = categories.length
    const totalTransactions = categories.reduce(
      (sum, category) => sum + (category.transactionCount ?? 0),
      0,
    )
    const mostUsed = [...categories].sort(
      (a, b) => (b.transactionCount ?? 0) - (a.transactionCount ?? 0),
    )[0]
    return { totalCategories, totalTransactions, mostUsed }
  }, [categories])

  async function handleConfirmDelete() {
    if (!deletingId) return
    setDeleting(true)
    try {
      await deleteCategory({ variables: { id: deletingId } })
      setDeletingId(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao excluir')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
          <p className="text-sm text-gray-500">
            Organize suas transações por categorias
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          Nova categoria
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total de Categorias"
          value={String(stats.totalCategories)}
          icon={<TagIcon size={20} strokeWidth={1.75} />}
          iconClassName="bg-gray-100 text-gray-800"
        />
        <StatCard
          label="Total de Transações"
          value={String(stats.totalTransactions)}
          icon={<ArrowUpDown size={20} strokeWidth={1.75} />}
          iconClassName="bg-purple-light text-purple-base"
        />
        <StatCard
          label="Categoria Mais Utilizada"
          value={stats.mostUsed?.title ?? '—'}
          icon={
            stats.mostUsed ? (
              <CategoryIcon
                name={stats.mostUsed.icon}
                size={20}
                strokeWidth={1.75}
              />
            ) : (
              <TagIcon size={20} strokeWidth={1.75} />
            )
          }
          iconClassName={
            stats.mostUsed
              ? getCategoryPalette(stats.mostUsed.color).soft
              : 'bg-blue-light text-blue-base'
          }
        />
      </div>

      {loading && !data ? (
        <p className="text-sm text-gray-500">Carregando...</p>
      ) : error ? (
        <p className="rounded-lg bg-red-light px-3 py-2 text-sm text-danger">
          {error.message}
        </p>
      ) : categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => {
            const palette = getCategoryPalette(category.color)
            return (
              <article
                key={category.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-lg',
                      palette.soft,
                    )}
                  >
                    <CategoryIcon name={category.icon} className="h-5 w-5" />
                  </span>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="border border-gray-300 text-danger hover:bg-transparent"
                      onClick={() => setDeletingId(category.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="border border-gray-300 text-gray-800 hover:bg-transparent"
                      onClick={() => {
                        setEditing(category)
                        setDialogOpen(true)
                      }}
                    >
                      <SquarePen className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <h3 className="text-base font-semibold text-gray-900">
                  {category.title}
                </h3>
                <p className="mt-1 min-h-10 text-sm text-gray-500">
                  {category.description || 'Sem descrição'}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Tag label={category.title} color={category.color} />
                  <span className="text-xs text-gray-500">
                    {category.transactionCount}{' '}
                    {category.transactionCount === 1 ? 'item' : 'itens'}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhuma categoria criada"
          description="Crie categorias para classificar suas transações."
          action={
            <Button
              onClick={() => {
                setEditing(null)
                setDialogOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Nova categoria
            </Button>
          }
        />
      )}

      <CategoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
      />

      <ConfirmDialog
        open={Boolean(deletingId)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeletingId(null)
        }}
        title="Excluir categoria?"
        description={
          deletingCategory
            ? `Tem certeza que deseja excluir a categoria “${deletingCategory.title}”? Essa ação não pode ser desfeita.`
            : 'Tem certeza que deseja excluir esta categoria? Essa ação não pode ser desfeita.'
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  iconClassName,
}: {
  label: string
  value: string
  icon: ReactNode
  iconClassName?: string
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <span
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
            iconClassName,
          )}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="truncate text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
            {label}
          </p>
        </div>
      </div>
    </div>
  )
}
