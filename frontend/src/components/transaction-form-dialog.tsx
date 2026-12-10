import { useMutation, useQuery } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CATEGORIES_QUERY,
  CREATE_TRANSACTION_MUTATION,
  DASHBOARD_SUMMARY_QUERY,
  TRANSACTIONS_QUERY,
  UPDATE_TRANSACTION_MUTATION,
} from '@/graphql/operations'
import { toDateInputValue } from '@/lib/format'
import { cn } from '@/lib/utils'

const schema = z.object({
  description: z.string().min(1, 'Descrição obrigatória'),
  amount: z
    .number({ error: 'Informe um valor válido' })
    .positive('Informe um valor maior que zero'),
  type: z.enum(['INCOME', 'EXPENSE']),
  date: z.string().min(1, 'Data obrigatória'),
  categoryId: z.string().min(1, 'Categoria obrigatória'),
})

type FormValues = z.infer<typeof schema>

export type TransactionFormItem = {
  id: string
  description: string
  amount: number
  type: 'INCOME' | 'EXPENSE'
  date: string
  category: { id: string }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: TransactionFormItem | null
}

export function TransactionFormDialog({
  open,
  onOpenChange,
  transaction = null,
}: Props) {
  const isEditing = Boolean(transaction)
  const { data } = useQuery(CATEGORIES_QUERY, { skip: !open })
  const categories = data?.categories ?? []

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
      description: '',
      amount: 0,
      type: 'EXPENSE',
      date: toDateInputValue(),
      categoryId: '',
    },
  })

  const selectedType = watch('type')

  const [createTransaction] = useMutation(CREATE_TRANSACTION_MUTATION, {
    refetchQueries: [
      { query: TRANSACTIONS_QUERY },
      { query: DASHBOARD_SUMMARY_QUERY },
      { query: CATEGORIES_QUERY },
    ],
  })
  const [updateTransaction] = useMutation(UPDATE_TRANSACTION_MUTATION, {
    refetchQueries: [
      { query: TRANSACTIONS_QUERY },
      { query: DASHBOARD_SUMMARY_QUERY },
      { query: CATEGORIES_QUERY },
    ],
  })

  useEffect(() => {
    if (open) {
      reset({
        description: transaction?.description ?? '',
        amount: transaction?.amount ?? 0,
        type: transaction?.type ?? 'EXPENSE',
        date: toDateInputValue(transaction?.date),
        categoryId: transaction?.category.id ?? categories[0]?.id ?? '',
      })
    }
  }, [open, transaction, categories, reset])

  async function onSubmit(values: FormValues) {
    const input = {
      description: values.description,
      amount: values.amount,
      type: values.type,
      date: new Date(`${values.date}T12:00:00.000Z`).toISOString(),
      categoryId: values.categoryId,
    }

    try {
      if (isEditing && transaction) {
        await updateTransaction({
          variables: { id: transaction.id, input },
        })
      } else {
        await createTransaction({ variables: { input } })
      }
      onOpenChange(false)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erro ao salvar transação')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Editar transação' : 'Nova transação'}
          </DialogTitle>
          <DialogDescription>
            Registre sua despesa ou receita
          </DialogDescription>
        </DialogHeader>

        {categories.length === 0 ? (
          <div className="space-y-4 rounded-lg bg-gray-100 p-4 text-sm text-gray-600">
            <p>Crie ao menos uma categoria antes de adicionar transações.</p>
            <Button asChild variant="secondary" className="w-full">
              <Link to="/categories" onClick={() => onOpenChange(false)}>
                Ir para Categorias
              </Link>
            </Button>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setValue('type', 'EXPENSE', { shouldValidate: true })}
                className={cn(
                  'flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition',
                  selectedType === 'EXPENSE'
                    ? 'border-danger bg-red-light text-danger'
                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100',
                )}
              >
                <ArrowDownCircle className="h-4 w-4" />
                Despesa
              </button>
              <button
                type="button"
                onClick={() => setValue('type', 'INCOME', { shouldValidate: true })}
                className={cn(
                  'flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition',
                  selectedType === 'INCOME'
                    ? 'border-success bg-green-light text-success'
                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100',
                )}
              >
                <ArrowUpCircle className="h-4 w-4" />
                Receita
              </button>
            </div>

            <Input
              label="Descrição"
              placeholder="Ex: Almoço no restaurante"
              error={errors.description?.message}
              {...register('description')}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Data"
                type="date"
                error={errors.date?.message}
                {...register('date')}
              />
              <Input
                label="Valor"
                type="number"
                step="0.01"
                min="0"
                placeholder="R$ 0,00"
                error={errors.amount?.message}
                {...register('amount', { valueAsNumber: true })}
              />
            </div>

            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    label="Categoria"
                    error={errors.categoryId?.message}
                  >
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(
                      (category: { id: string; title: string }) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.title}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              )}
            />

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              Salvar
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
