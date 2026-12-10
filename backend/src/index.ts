import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import { createContext } from './context.js'
import { resolvers } from './resolvers/index.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const typeDefs = readFileSync(join(__dirname, 'schema.graphql'), 'utf8')

const PORT = Number(process.env.PORT ?? 4000)

async function bootstrap() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required')
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required')
  }

  const app = express()
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  })

  await server.start()

  app.use(
    '/graphql',
    cors({
      origin: true,
      credentials: true,
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => createContext({ req }),
    }),
  )

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.listen(PORT, () => {
    console.log(`Financy API ready at http://localhost:${PORT}/graphql`)
  })
}

bootstrap().catch((error) => {
  console.error(error)
  process.exit(1)
})
