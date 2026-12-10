import type { Context } from '../context.js'
import { badRequest, notFound } from '../lib/errors.js'
import { requireUser } from '../lib/requireUser.js'
import { validateAmount } from '../lib/validation.js'

type TransactionType = 'INCOME' | 'EXPENSE'

type CreateTransactionArgs = {
  input: {
    description: string
    amount: number
    type: TransactionType
    date: string | Date
    categoryId: string
  }
}

type UpdateTransactionArgs = {
  id: string
  input: {
    description?: string | null
    amount?: number | null
    type?: TransactionType | null
    date?: string | Date | null
    categoryId?: string | null
  }
}

type TransactionsFilter = {
  search?: string | null
  type?: TransactionType | null
  categoryId?: string | null
  month?: number | null
  year?: number | null
  page?: number | null
  pageSize?: number | null
}

async function assertOwnedCategory(
  context: Context,
  userId: string,
  categoryId: string,
) {
  const category = await context.prisma.category.findFirst({
    where: { id: categoryId, userId },
  })
  if (!category) {
    throw badRequest('Categoria inválida')
  }
  return category
}

function buildDateRange(month?: number | null, year?: number | null) {
  if (!month || !year) return undefined
  if (month < 1 || month > 12) {
    throw badRequest('Mês inválido')
  }

  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0))
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0))
  return { gte: start, lt: end }
}

export const transactionResolvers = {
  Query: {
    transactions: async (
      _: unknown,
      { filter }: { filter?: TransactionsFilter | null },
      context: Context,
    ) => {
      const user = requireUser(context)
      const page = Math.max(1, filter?.page ?? 1)
      const pageSize = Math.min(50, Math.max(1, filter?.pageSize ?? 10))
      const dateRange = buildDateRange(filter?.month, filter?.year)

      const where = {
        userId: user.id,
        ...(filter?.type ? { type: filter.type } : {}),
        ...(filter?.categoryId ? { categoryId: filter.categoryId } : {}),
        ...(filter?.search
          ? {
              description: {
                contains: filter.search.trim(),
              },
            }
          : {}),
        ...(dateRange ? { date: dateRange } : {}),
      }

      const [items, totalCount] = await Promise.all([
        context.prisma.transaction.findMany({
          where,
          include: { category: true },
          orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        context.prisma.transaction.count({ where }),
      ])

      return {
        items,
        totalCount,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
      }
    },

    transaction: async (
      _: unknown,
      { id }: { id: string },
      context: Context,
    ) => {
      const user = requireUser(context)
      const transaction = await context.prisma.transaction.findFirst({
        where: { id, userId: user.id },
        include: { category: true },
      })
      if (!transaction) {
        throw notFound('Transação não encontrada')
      }
      return transaction
    },
  },

  Mutation: {
    createTransaction: async (
      _: unknown,
      { input }: CreateTransactionArgs,
      context: Context,
    ) => {
      const user = requireUser(context)
      if (!input.description.trim()) {
        throw badRequest('A descrição é obrigatória')
      }
      validateAmount(input.amount)
      await assertOwnedCategory(context, user.id, input.categoryId)

      return context.prisma.transaction.create({
        data: {
          description: input.description.trim(),
          amount: input.amount,
          type: input.type,
          date: new Date(input.date),
          categoryId: input.categoryId,
          userId: user.id,
        },
        include: { category: true },
      })
    },

    updateTransaction: async (
      _: unknown,
      { id, input }: UpdateTransactionArgs,
      context: Context,
    ) => {
      const user = requireUser(context)
      const transaction = await context.prisma.transaction.findFirst({
        where: { id, userId: user.id },
      })
      if (!transaction) {
        throw notFound('Transação não encontrada')
      }

      if (input.amount !== undefined && input.amount !== null) {
        validateAmount(input.amount)
      }
      if (input.description !== undefined && input.description !== null) {
        if (!input.description.trim()) {
          throw badRequest('A descrição é obrigatória')
        }
      }
      if (input.categoryId) {
        await assertOwnedCategory(context, user.id, input.categoryId)
      }

      return context.prisma.transaction.update({
        where: { id },
        data: {
          ...(input.description !== undefined && input.description !== null
            ? { description: input.description.trim() }
            : {}),
          ...(input.amount !== undefined && input.amount !== null
            ? { amount: input.amount }
            : {}),
          ...(input.type !== undefined && input.type !== null
            ? { type: input.type }
            : {}),
          ...(input.date !== undefined && input.date !== null
            ? { date: new Date(input.date) }
            : {}),
          ...(input.categoryId
            ? { categoryId: input.categoryId }
            : {}),
        },
        include: { category: true },
      })
    },

    deleteTransaction: async (
      _: unknown,
      { id }: { id: string },
      context: Context,
    ) => {
      const user = requireUser(context)
      const transaction = await context.prisma.transaction.findFirst({
        where: { id, userId: user.id },
      })
      if (!transaction) {
        throw notFound('Transação não encontrada')
      }

      await context.prisma.transaction.delete({ where: { id } })
      return true
    },
  },

  Transaction: {
    category: async (
      parent: { categoryId: string; category?: unknown },
      _: unknown,
      context: Context,
    ) => {
      if (parent.category) return parent.category
      return context.prisma.category.findUniqueOrThrow({
        where: { id: parent.categoryId },
      })
    },
  },
}
