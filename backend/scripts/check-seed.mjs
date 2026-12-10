import { PrismaClient } from '@prisma/client'

const p = new PrismaClient()

const users = await p.user.findMany({
  select: {
    id: true,
    email: true,
    name: true,
    _count: { select: { categories: true, transactions: true } },
  },
})
console.log(JSON.stringify(users, null, 2))

const cats = await p.category.findMany({
  select: { title: true, icon: true, color: true, userId: true },
})
console.log(
  'cats',
  cats.length,
  cats.map((c) => c.title),
)

await p.$disconnect()
