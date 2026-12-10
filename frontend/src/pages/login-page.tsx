import { useMutation } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, Mail, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/auth-context'
import { LOGIN_MUTATION } from '@/graphql/operations'

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
  remember: z.boolean(),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  })

  const [login] = useMutation(LOGIN_MUTATION)
  const remember = watch('remember')

  async function onSubmit(values: FormValues) {
    setFormError(null)
    try {
      const { data } = await login({
        variables: {
          input: {
            email: values.email,
            password: values.password,
          },
        },
      })
      signIn(
        data.login.token,
        {
          id: data.login.user.id,
          name: data.login.user.name,
          email: data.login.user.email,
        },
        values.remember,
      )
      navigate('/', { replace: true })
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Não foi possível entrar',
      )
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 py-10">
      <Logo className="mb-8" />
      <div className="w-full max-w-[420px] rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Fazer login</h1>
          <p className="mt-1 text-sm text-gray-600">
            Entre na sua conta para continuar
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="E-mail"
            type="email"
            placeholder="mail@exemplo.com"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Senha"
            type={showPassword ? 'text' : 'password'}
            placeholder="Digite sua senha"
            leftIcon={<Lock className="h-4 w-4" />}
            rightIcon={
              <button
                type="button"
                className="text-gray-500 hover:text-gray-800"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-800" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-800" />
                )}
              </button>
            }
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(checked) =>
                  setValue('remember', checked === true)
                }
              />
              <Label htmlFor="remember" className="font-normal text-gray-700">
                Lembrar-me
              </Label>
            </div>
            <span
              className="cursor-default text-sm font-medium text-brand-base opacity-60"
              title="Fora do escopo deste desafio"
            >
              Recuperar senha
            </span>
          </div>

          {formError ? (
            <p className="rounded-lg bg-red-light px-3 py-2 text-sm text-danger">
              {formError}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            Entrar
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-500">ou</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <p className="mb-3 text-center text-[14px] leading-5 font-normal text-gray-600">
          Ainda não tem uma conta?
        </p>
        <Button asChild variant="secondary" size="lg" className="w-full">
          <Link to="/signup">
            <UserPlus className="h-4 w-4" />
            Criar conta
          </Link>
        </Button>
      </div>
    </div>
  )
}
