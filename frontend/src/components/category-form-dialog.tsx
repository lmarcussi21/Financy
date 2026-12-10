import { useMutation } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { CategoryIcon } from '@/components/category-icon'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  CATEGORIES_QUERY,
  CREATE_CATEGORY_MUTATION,
  DASHBOARD_SUMMARY_QUERY,
  UPDATE_CATEGORY_MUTATION,
} from '@/graphql/operations'
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  categoryColorClasses,
  type CategoryColor,
} from '@/lib/category-options'
import { cn } from '@/lib/utils'

const schema = z.object({
  title: z.string().min(1, 'Título obrigatório'),
  description: z.string().optional(),
  icon: z.string().min(1, 'Ícone obrigatório'),
  color: z.string().min(1, 'Cor obrigatória'),
})

type FormValues = z.infer<typeof schema>

export type CategoryFormItem = {
  id: string
  title: string
  description?: string | null
  icon: string
  color: string
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: CategoryFormItem | null
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category = null,
}: Props) {
  const isEditing = Boolean(category)
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      icon: 'BriefcaseBusiness',
      color: 'green',
    },
  })

  const selectedIcon = watch('icon')
  const selectedColor = watch('color')

  const [createCategory] = useMutation(CREATE_CATEGORY_MUTATION, {
    refetchQueries: [
      { query: CATEGORIES_QUERY },
      { query: DASHBOARD_SUMMARY_QUERY },
    ],
  })
  const [updateCategory] = useMutation(UPDATE_CATEGORY_MUTATION, {
    refetchQueries: [
      { query: CATEGORIES_QUERY },
      { query: DASHBOARD_SUMMARY_QUERY },
    ],
  })

  useEffect(() => {
    if (open) {
      reset({
        title: category?.title ?? '',
        description: category?.description ?? '',
        icon: category?.icon ?? 'BriefcaseBusiness',
        color: category?.color ?? 'green',
      })
    }
  }, [open, category, reset])

  async function onSubmit(values: FormValues) {
    try {
      if (isEditing && category) {
        await updateCategory({
          variables: {
            id: category.id,
            input: {
              title: values.title,
              description: values.description || null,
              icon: values.icon,
              color: values.color,
            },
          },
        })
      } else {
        await createCategory({
          variables: {
            input: {
              title: values.title,
              description: values.description || null,
              icon: values.icon,
              color: values.color,
            },
          },
        })
      }
      onOpenChange(false)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao salvar categoria')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Editar categoria' : 'Nova categoria'}
          </DialogTitle>
          <DialogDescription>
            Organize suas transações com categorias
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Título"
            placeholder="Ex: Alimentação"
            error={errors.title?.message}
            {...register('title')}
          />
          <Textarea
            label="Descrição"
            placeholder="Descrição da categoria"
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900">Ícone</p>
            <div className="grid grid-cols-8 gap-2">
              {CATEGORY_ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() =>
                    setValue('icon', icon, { shouldValidate: true })
                  }
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg border bg-gray-100 text-gray-700 transition',
                    selectedIcon === icon
                      ? 'border-brand-base'
                      : 'border-transparent hover:border-brand-base',
                  )}
                  aria-label={icon}
                  title={icon}
                >
                  <CategoryIcon name={icon} size={20} strokeWidth={1.75} />
                </button>
              ))}
            </div>
            {errors.icon?.message ? (
              <p className="text-xs text-danger">{errors.icon.message}</p>
            ) : null}
          </div>

          <Controller
            control={control}
            name="color"
            render={() => (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-900">Cor</p>
                <div className="flex w-full gap-2">
                  {CATEGORY_COLORS.map((color) => {
                    const palette = categoryColorClasses[color as CategoryColor]
                    const selected = selectedColor === color

                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          setValue('color', color, { shouldValidate: true })
                        }
                        className={cn(
                          'flex h-9 min-w-0 flex-1 items-center justify-center rounded-md border p-[3px] transition',
                          selected ? palette.border : 'border-gray-200',
                        )}
                        aria-label={color}
                        aria-pressed={selected}
                      >
                        <span
                          className={cn(
                            'h-full w-full rounded-[5px]',
                            palette.swatch,
                          )}
                        />
                      </button>
                    )
                  })}
                </div>
                {errors.color?.message ? (
                  <p className="text-xs text-danger">{errors.color.message}</p>
                ) : null}
              </div>
            )}
          />

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
