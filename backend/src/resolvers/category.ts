import type { Context } from '../context.js'
import { badRequest, notFound } from '../lib/errors.js'
import { requireUser } from '../lib/requireUser.js'
import {
  validateCategoryColor,
  validateCategoryTitle,
} from '../lib/validation.js'

type CreateCategoryArgs = {
  input: {
    title: string
    description?: string | null
    icon: string
    color: string
  }
}

type UpdateCategoryArgs = {
  id: string
  input: {
    title?: string | null
    description?: string | null
    icon?: string | null
    color?: string | null
  }
}

export const categoryResolvers = {
  Category: {
    transactionCount: async (
      parent: { id: string; _count?: { transactions: number } },
      _: unknown,
      context: Context,
    ) => {
      if (parent._count?.transactions !== undefined) {
        return parent._count.transactions
      }
      return context.prisma.transaction.count({
        where: { categoryId: parent.id },
      })
    },
  },

  Query: {
    categories: async (_: unknown, __: unknown, context: Context) => {
      const user = requireUser(context)
      return context.prisma.category.findMany({
        where: { userId: user.id },
        include: { _count: { select: { transactions: true } } },
        orderBy: { title: 'asc' },
      })
    },

    category: async (
      _: unknown,
      { id }: { id: string },
      context: Context,
    ) => {
      const user = requireUser(context)
      const category = await context.prisma.category.findFirst({
        where: { id, userId: user.id },
        include: { _count: { select: { transactions: true } } },
      })
      if (!category) {
        throw notFound('Categoria não encontrada')
      }
      return category
    },
  },

  Mutation: {
    createCategory: async (
      _: unknown,
      { input }: CreateCategoryArgs,
      context: Context,
    ) => {
      const user = requireUser(context)
      validateCategoryTitle(input.title)
      validateCategoryColor(input.color)

      const title = input.title.trim()
      const existing = await context.prisma.category.findFirst({
        where: { userId: user.id, title },
      })
      if (existing) {
        throw badRequest('Já existe uma categoria com este título')
      }

      return context.prisma.category.create({
        data: {
          title,
          description: input.description?.trim() || null,
          icon: input.icon,
          color: input.color,
          userId: user.id,
        },
      })
    },

    updateCategory: async (
      _: unknown,
      { id, input }: UpdateCategoryArgs,
      context: Context,
    ) => {
      const user = requireUser(context)
      const category = await context.prisma.category.findFirst({
        where: { id, userId: user.id },
      })
      if (!category) {
        throw notFound('Categoria não encontrada')
      }

      if (input.title !== undefined && input.title !== null) {
        validateCategoryTitle(input.title)
      }
      if (input.color !== undefined && input.color !== null) {
        validateCategoryColor(input.color)
      }

      const title = input.title?.trim()
      if (title && title !== category.title) {
        const duplicate = await context.prisma.category.findFirst({
          where: { userId: user.id, title, NOT: { id } },
        })
        if (duplicate) {
          throw badRequest('Já existe uma categoria com este título')
        }
      }

      return context.prisma.category.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title } : {}),
          ...(input.description !== undefined
            ? { description: input.description?.trim() || null }
            : {}),
          ...(input.icon !== undefined && input.icon !== null
            ? { icon: input.icon }
            : {}),
          ...(input.color !== undefined && input.color !== null
            ? { color: input.color }
            : {}),
        },
      })
    },

    deleteCategory: async (
      _: unknown,
      { id }: { id: string },
      context: Context,
    ) => {
      const user = requireUser(context)
      const category = await context.prisma.category.findFirst({
        where: { id, userId: user.id },
        include: { _count: { select: { transactions: true } } },
      })
      if (!category) {
        throw notFound('Categoria não encontrada')
      }
      if (category._count.transactions > 0) {
        throw badRequest(
          'Não é possível excluir uma categoria que possui transações vinculadas',
        )
      }

      await context.prisma.category.delete({ where: { id } })
      return true
    },
  },
}
