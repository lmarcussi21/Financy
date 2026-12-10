import type { Request } from 'express'
import { prisma } from './lib/prisma.js'
import { verifyToken } from './lib/auth.js'
import type { User } from '@prisma/client'

export type Context = {
  prisma: typeof prisma
  user: User | null
}

export async function createContext({ req }: { req: Request }): Promise<Context> {
  const header = req.headers.authorization
  let user: User | null = null

  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7)
    try {
      const payload = verifyToken(token)
      user = await prisma.user.findUnique({ where: { id: payload.userId } })
    } catch {
      user = null
    }
  }

  return { prisma, user }
}
