import type { Context } from '../context.js'
import { unauthorized } from './errors.js'
import type { User } from '@prisma/client'

export function requireUser(context: Context): User {
  if (!context.user) {
    throw unauthorized()
  }
  return context.user
}
