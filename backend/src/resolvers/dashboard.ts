import type { Context } from '../context.js'
import { requireUser } from '../lib/requireUser.js'

function currentMonthRange(now = new Date()) {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const start = new Date(Date.UTC(year, month, 1, 0, 0, 0))
  const end = new Date(Date.UTC(year, month + 1, 1, 0, 0, 0))
  return { start, end }
}

export const dashboardResolvers = {
  Query: {
    dashboardSummary: async (_: unknown, __: unknown, context: Context) => {
      const user = requireUser(context)
      const { start, end } = currentMonthRange()

      const [monthlyTransactions, recentTransactions] = await Promise.all([
        context.prisma.transaction.findMany({
          where: {
            userId: user.id,
            date: { gte: start, lt: end },
          },
          include: { category: true },
        }),
        context.prisma.transaction.findMany({
          where: { userId: user.id },
          include: { category: true },
          orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
          take: 5,
        }),
      ])

      let monthlyIncome = 0
      let monthlyExpense = 0
      const breakdownMap = new Map<
        string,
        { category: (typeof monthlyTransactions)[number]['category']; total: number; count: number }
      >()

      for (const tx of monthlyTransactions) {
        if (tx.type === 'INCOME') {
          monthlyIncome += tx.amount
        } else {
          monthlyExpense += tx.amount
          const current = breakdownMap.get(tx.categoryId)
          if (current) {
            current.total += tx.amount
            current.count += 1
          } else {
            breakdownMap.set(tx.categoryId, {
              category: tx.category,
              total: tx.amount,
              count: 1,
            })
          }
        }
      }

      const categoryBreakdown = Array.from(breakdownMap.values()).sort(
        (a, b) => b.total - a.total,
      )

      return {
        balance: monthlyIncome - monthlyExpense,
        monthlyIncome,
        monthlyExpense,
        recentTransactions,
        categoryBreakdown,
      }
    },
  },
}
