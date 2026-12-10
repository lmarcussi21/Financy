import { useMutation } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut, Mail, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/auth-context'
import { UPDATE_PROFILE_MUTATION } from '@/graphql/operations'
import { getInitials } from '@/lib/format'

const schema = z.object({
  name: z.string().min(2, 'Informe um nome válido'),
})

type FormValues = z.infer<typeof schema>

export function ProfilePage() {
  const navigate = useNavigate()
  const { user, setUser, signOut } = useAuth()
  const [message, setMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name ?? '' },
  })

  const [updateProfile] = useMutation(UPDATE_PROFILE_MUTATION)

  useEffect(() => {
    reset({ name: user?.name ?? '' })
  }, [user, reset])

  async function onSubmit(values: FormValues) {
    setFormError(null)
    setMessage(null)
    try {
      const { data } = await updateProfile({
        variables: { input: { name: values.name } },
      })
      setUser({
        id: data.updateProfile.id,
        name: data.updateProfile.name,
        email: data.updateProfile.email,
      })
      setMessage('Perfil atualizado com sucesso.')
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Erro ao atualizar perfil',
      )
    }
  }

  function handleSignOut() {
    signOut()
    navigate('/', { replace: true })
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-200 text-2xl font-semibold text-gray-800">
            {getInitials(user.name)}
          </div>
          <p className="text-lg font-semibold text-gray-900">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Nome completo"
            leftIcon={<User className="h-4 w-4" />}
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="E-mail"
            value={user.email}
            leftIcon={<Mail className="h-4 w-4" />}
            hint="O e-mail não pode ser alterado"
            disabled
          />

          {formError ? (
            <p className="rounded-lg bg-red-light px-3 py-2 text-sm text-danger">
              {formError}
            </p>
          ) : null}
          {message ? (
            <p className="rounded-lg bg-green-light px-3 py-2 text-sm text-success">
              {message}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            Salvar alterações
          </Button>
        </form>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="mt-3 w-full text-danger hover:bg-red-light"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sair da conta
        </Button>
      </div>
    </div>
  )
}
