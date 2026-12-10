import { GraphQLError } from 'graphql'

export function unauthorized(message = 'Não autenticado') {
  return new GraphQLError(message, {
    extensions: { code: 'UNAUTHENTICATED' },
  })
}

export function forbidden(message = 'Acesso negado') {
  return new GraphQLError(message, {
    extensions: { code: 'FORBIDDEN' },
  })
}

export function badRequest(message: string) {
  return new GraphQLError(message, {
    extensions: { code: 'BAD_USER_INPUT' },
  })
}

export function notFound(message: string) {
  return new GraphQLError(message, {
    extensions: { code: 'NOT_FOUND' },
  })
}
