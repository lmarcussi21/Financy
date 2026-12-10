import type { Context } from '../context.js'
import {
  comparePassword,
  hashPassword,
  signToken,
} from '../lib/auth.js'
import { badRequest } from '../lib/errors.js'
import { requireUser } from '../lib/requireUser.js'
import {
  validateEmail,
  validateName,
  validatePassword,
} from '../lib/validation.js'

type RegisterArgs = {
  input: { name: string; email: string; password: string }
}

type LoginArgs = {
  input: { email: string; password: string }
}

type UpdateProfileArgs = {
  input: { name: string }
}

export const authResolvers = {
  Query: {
    me: (_: unknown, __: unknown, context: Context) => requireUser(context),
  },
  Mutation: {
    register: async (_: unknown, { input }: RegisterArgs, context: Context) => {
      validateName(input.name)
      validateEmail(input.email)
      validatePassword(input.password)

      const email = input.email.trim().toLowerCase()
      const existing = await context.prisma.user.findUnique({ where: { email } })
      if (existing) {
        throw badRequest('E-mail já cadastrado')
      }

      const user = await context.prisma.user.create({
        data: {
          name: input.name.trim(),
          email,
          passwordHash: await hashPassword(input.password),
        },
      })

      return { token: signToken(user.id), user }
    },

    login: async (_: unknown, { input }: LoginArgs, context: Context) => {
      validateEmail(input.email)
      const email = input.email.trim().toLowerCase()
      const user = await context.prisma.user.findUnique({ where: { email } })

      if (!user || !(await comparePassword(input.password, user.passwordHash))) {
        throw badRequest('E-mail ou senha inválidos')
      }

      return { token: signToken(user.id), user }
    },

    updateProfile: async (
      _: unknown,
      { input }: UpdateProfileArgs,
      context: Context,
    ) => {
      const user = requireUser(context)
      validateName(input.name)

      return context.prisma.user.update({
        where: { id: user.id },
        data: { name: input.name.trim() },
      })
    },
  },
}
