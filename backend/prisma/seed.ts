import 'dotenv/config'
import { PrismaClient, type TransactionType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

type SeedTx = {
  description: string
  amount: number
  type: TransactionType
  day: number
  category: string
}

async function main() {
  const email = 'demo@financy.com'
  const passwordHash = await bcrypt.hash('demo12345', 10)

  await prisma.transaction.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany({ where: { email } })

  const user = await prisma.user.create({
    data: {
      name: 'Conta teste',
      email,
      passwordHash,
    },
  })

  const categoryDefs = [
    {
      title: 'Alimentação',
      description: 'Restaurantes, delivery e refeições',
      icon: 'Utensils',
      color: 'blue',
    },
    {
      title: 'Entretenimento',
      description: 'Cinema, jogos e lazer',
      icon: 'Ticket',
      color: 'pink',
    },
    {
      title: 'Investimento',
      description: 'Aplicações e retornos financeiros',
      icon: 'PiggyBank',
      color: 'green',
    },
    {
      title: 'Mercado',
      description: 'Compras de supermercado e mantimentos',
      icon: 'ShoppingCart',
      color: 'orange',
    },
    {
      title: 'Salário',
      description: 'Renda mensal e bonificações',
      icon: 'BriefcaseBusiness',
      color: 'green',
    },
    {
      title: 'Saúde',
      description: 'Medicamentos, consultas e exames',
      icon: 'HeartPulse',
      color: 'red',
    },
    {
      title: 'Transporte',
      description: 'Gasolina, transporte público e viagens',
      icon: 'CarFront',
      color: 'purple',
    },
    {
      title: 'Utilidades',
      description: 'Energia, água, internet e telefone',
      icon: 'Home',
      color: 'yellow',
    },
  ] as const

  const categories = await Promise.all(
    categoryDefs.map((category) =>
      prisma.category.create({
        data: {
          ...category,
          userId: user.id,
        },
      }),
    ),
  )

  const byTitle = Object.fromEntries(categories.map((c) => [c.title, c]))
  const now = new Date()
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()

  const transactions: SeedTx[] = [
    // Alimentação — 12
    { description: 'Almoço no restaurante', amount: 45.8, type: 'EXPENSE', day: 2, category: 'Alimentação' },
    { description: 'Jantar no restaurante', amount: 120, type: 'EXPENSE', day: 3, category: 'Alimentação' },
    { description: 'Delivery iFood', amount: 62.5, type: 'EXPENSE', day: 4, category: 'Alimentação' },
    { description: 'Café da manhã', amount: 28.9, type: 'EXPENSE', day: 5, category: 'Alimentação' },
    { description: 'Padaria', amount: 34.2, type: 'EXPENSE', day: 6, category: 'Alimentação' },
    { description: 'Marmita', amount: 22, type: 'EXPENSE', day: 7, category: 'Alimentação' },
    { description: 'Lanche da tarde', amount: 18.5, type: 'EXPENSE', day: 9, category: 'Alimentação' },
    { description: 'Pizza', amount: 79.9, type: 'EXPENSE', day: 11, category: 'Alimentação' },
    { description: 'Hambúrguer', amount: 54, type: 'EXPENSE', day: 13, category: 'Alimentação' },
    { description: 'Açaí', amount: 26.5, type: 'EXPENSE', day: 15, category: 'Alimentação' },
    { description: 'Restaurante japonês', amount: 185, type: 'EXPENSE', day: 18, category: 'Alimentação' },
    { description: 'Delivery jantar', amount: 71.3, type: 'EXPENSE', day: 20, category: 'Alimentação' },

    // Entretenimento — 2
    { description: 'Cinema', amount: 80, type: 'EXPENSE', day: 6, category: 'Entretenimento' },
    { description: 'Assinatura streaming', amount: 55.9, type: 'EXPENSE', day: 12, category: 'Entretenimento' },

    // Investimento — 1
    { description: 'Dividendos ações', amount: 320, type: 'INCOME', day: 5, category: 'Investimento' },

    // Mercado — 3
    { description: 'Compras no supermercado', amount: 156.3, type: 'EXPENSE', day: 3, category: 'Mercado' },
    { description: 'Feira da semana', amount: 87.4, type: 'EXPENSE', day: 10, category: 'Mercado' },
    { description: 'Hortifruti', amount: 64.2, type: 'EXPENSE', day: 17, category: 'Mercado' },

    // Salário — 3
    { description: 'Pagamento de Salário', amount: 4250, type: 'INCOME', day: 1, category: 'Salário' },
    { description: 'Bonificação trimestral', amount: 800, type: 'INCOME', day: 8, category: 'Salário' },
    { description: 'Vale refeição', amount: 650, type: 'INCOME', day: 1, category: 'Salário' },

    // Saúde — 0

    // Transporte — 8
    { description: 'Uber para o trabalho', amount: 28.5, type: 'EXPENSE', day: 2, category: 'Transporte' },
    { description: 'Combustível', amount: 250, type: 'EXPENSE', day: 4, category: 'Transporte' },
    { description: 'Estacionamento', amount: 15, type: 'EXPENSE', day: 5, category: 'Transporte' },
    { description: 'Metrô', amount: 10.4, type: 'EXPENSE', day: 7, category: 'Transporte' },
    { description: 'Uber volta', amount: 32.1, type: 'EXPENSE', day: 9, category: 'Transporte' },
    { description: 'Pedágio', amount: 22.8, type: 'EXPENSE', day: 14, category: 'Transporte' },
    { description: 'Ônibus', amount: 8.6, type: 'EXPENSE', day: 16, category: 'Transporte' },
    { description: 'Combustível (posto)', amount: 198.5, type: 'EXPENSE', day: 21, category: 'Transporte' },

    // Utilidades — 7
    { description: 'Conta de luz', amount: 210.15, type: 'EXPENSE', day: 8, category: 'Utilidades' },
    { description: 'Conta de água', amount: 78.4, type: 'EXPENSE', day: 8, category: 'Utilidades' },
    { description: 'Internet', amount: 119.9, type: 'EXPENSE', day: 10, category: 'Utilidades' },
    { description: 'Telefone', amount: 69.9, type: 'EXPENSE', day: 10, category: 'Utilidades' },
    { description: 'Gás', amount: 95, type: 'EXPENSE', day: 12, category: 'Utilidades' },
    { description: 'Taxa de condomínio', amount: 450, type: 'EXPENSE', day: 5, category: 'Utilidades' },
    { description: 'Streaming TV', amount: 39.9, type: 'EXPENSE', day: 15, category: 'Utilidades' },
  ]

  await prisma.transaction.createMany({
    data: transactions.map((tx) => ({
      description: tx.description,
      amount: tx.amount,
      type: tx.type,
      date: new Date(Date.UTC(year, month, tx.day)),
      categoryId: byTitle[tx.category].id,
      userId: user.id,
    })),
  })

  console.log('Seed concluído:')
  console.log('  E-mail: demo@financy.com')
  console.log('  Senha:  demo12345')
  console.log(`  Categorias: ${categories.length}`)
  console.log(`  Transações: ${transactions.length}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
