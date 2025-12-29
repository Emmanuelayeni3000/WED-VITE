'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import Link from 'next/link'
import Image from 'next/image'
import GoogleSignInButton from '@/components/ui/GoogleSignInButton'

const signInSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters long'),
})

type SignInFormValues = z.infer<typeof signInSchema>

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signIn } = useAuthStore()
  const [error, setError] = useState<string | null>(null)
  const verified = searchParams.get('verified')
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (values: SignInFormValues) => {
    setError(null)

    try {
      const { success, error: authError } = await signIn(
        values.email.trim().toLowerCase(),
        values.password
      )

      if (success) {
        router.push('/dashboard')
      } else {
        setError(
          authError ||
            'Sign-in failed. Please check your credentials and try again.'
        )
      }
    } catch (error) {
      console.error('Sign-in form error:', error)
      setError(
        'A network error occurred. Please check your connection and try again.'
      )
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-pearl-beige lg:flex-row">
      <div className="relative min-h-[200px] w-full overflow-hidden rounded-b-3xl bg-royal-navy/80 sm:min-h-[280px] lg:h-auto lg:min-h-screen lg:w-1/2 lg:rounded-none">
        <Image
          src="/images/hero1.jpg"
          alt="Elegant wedding celebration"
          fill
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-royal-navy/70" />
        <div className="relative z-10 flex h-full w-full flex-col justify-between gap-4 px-5 py-6 text-pure-white sm:gap-6 sm:px-8 sm:py-8 lg:justify-end lg:px-14 lg:pb-10 lg:pt-16 lg:-translate-y-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-foil/90 sm:gap-3 sm:text-sm sm:tracking-[0.3em]"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 sm:h-12 sm:w-12">
              <Image
                src="/Elivra-logo.png"
                alt="Elivra Logo"
                width={28}
                height={28}
                className="sm:w-8 sm:h-8"
              />
            </span>
            Back to home
          </Link>
          <div className="space-y-2 sm:space-y-4">
            <h2 className="font-playfair-display text-xl leading-tight sm:text-3xl lg:text-4xl xl:text-5xl">
              Welcome back to your celebration hub.
            </h2>
            <p className="hidden text-sm text-pure-white/80 sm:block sm:max-w-lg sm:text-base">
              Manage invitations, monitor RSVPs, and keep every detail on track
              with a dashboard designed for effortless planning.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-start justify-center px-4 py-6 sm:items-center sm:py-10 sm:px-6 lg:px-12">
        <Card className="w-full max-w-md bg-white/90 shadow-stats-card backdrop-blur">
          <CardHeader className="space-y-2 px-4 pt-5 pb-2 text-center sm:space-y-3 sm:px-6 sm:pt-6 sm:pb-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pearl-beige sm:h-14 sm:w-14">
              <Image
                src="/Elivra-logo.png"
                alt="Elivra Logo"
                width={36}
                height={36}
                className="transition-opacity duration-200 sm:w-10 sm:h-10"
                priority
              />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <CardTitle className="font-playfair-display text-2xl text-[#1D3557] sm:text-3xl">
                Sign In
              </CardTitle>
              <CardDescription className="text-xs text-slate-gray sm:text-sm">
                Enter your credentials to access your Elivra dashboard.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-5 sm:px-6 sm:pb-6">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 sm:space-y-6"
            >
              <div className="grid gap-1.5 sm:gap-2">
                <Label
                  htmlFor="email"
                  className="text-royal-navy font-inter text-sm"
                >
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  {...register('email')}
                  disabled={isSubmitting}
                  className="wedding-input"
                />
                {errors.email && (
                  <p className="text-xs text-blush font-inter sm:text-sm">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="grid gap-1.5 sm:gap-2">
                <Label
                  htmlFor="password"
                  className="text-royal-navy font-inter text-sm"
                >
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    disabled={isSubmitting}
                    className="wedding-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-royal-navy/60 transition hover:text-royal-navy"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-blush font-inter sm:text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>
              {verified === '1' && (
                <div className="rounded-md border border-green-200 bg-green-50 p-3">
                  <p className="text-sm text-green-600 font-inter text-center">
                    Email verified successfully! Please sign in to continue.
                  </p>
                </div>
              )}
              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 p-3">
                  <p className="text-sm text-red-600 font-inter text-center">
                    {error}
                  </p>
                  {error.includes('No account found') && (
                    <p className="mt-2 text-center text-xs text-red-500 font-inter">
                      <Link
                        href="/signup"
                        className="underline hover:text-red-700"
                      >
                        Create a new account instead
                      </Link>
                    </p>
                  )}
                </div>
              )}
              <Button
                type="submit"
                className="w-full bg-[#1D3557] text-[#ffffff] hover:bg-[#1D3557]/85"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
            <div className="relative my-6">
              <div
                className="absolute inset-0 flex items-center"
                aria-hidden="true"
              >
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-gray">
                  Or continue with
                </span>
              </div>
            </div>
            <GoogleSignInButton />
            <p className="mt-4 text-center text-sm text-slate-gray font-inter">
              Don&apos;t have an account?{' '}
              <Link
                href="/signup"
                className="font-medium text-royal-navy hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col bg-pearl-beige lg:flex-row">
          <div className="relative min-h-[200px] w-full overflow-hidden rounded-b-3xl bg-royal-navy/80 sm:min-h-[280px] lg:h-auto lg:min-h-screen lg:w-1/2 lg:rounded-none">
            <div className="absolute inset-0 bg-royal-navy/70" />
            <div className="relative z-10 flex h-full w-full flex-col justify-between gap-4 px-5 py-6 text-pure-white sm:gap-6 sm:px-8 sm:py-8 lg:justify-end lg:px-14 lg:pb-10 lg:pt-16 lg:-translate-y-8">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-foil/90 sm:gap-3 sm:text-sm sm:tracking-[0.3em]">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 animate-pulse sm:h-12 sm:w-12" />
                Loading...
              </div>
            </div>
          </div>
          <div className="flex flex-1 items-start justify-center px-4 py-6 sm:items-center sm:py-10 sm:px-6 lg:px-12">
            <Card className="w-full max-w-md bg-white/90 shadow-stats-card backdrop-blur animate-pulse">
              <CardHeader className="space-y-2 px-4 pt-5 pb-2 text-center sm:space-y-3 sm:px-6 sm:pt-6 sm:pb-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pearl-beige sm:h-14 sm:w-14" />
                <div className="space-y-1 sm:space-y-2">
                  <div className="h-7 bg-slate-200 rounded w-20 mx-auto sm:h-8 sm:w-24" />
                  <div className="h-3 bg-slate-200 rounded w-40 mx-auto sm:h-4 sm:w-48" />
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-5 space-y-4 sm:px-6 sm:pb-6 sm:space-y-6">
                <div className="h-10 bg-slate-200 rounded sm:h-12" />
                <div className="h-10 bg-slate-200 rounded sm:h-12" />
                <div className="h-10 bg-slate-200 rounded sm:h-12" />
              </CardContent>
            </Card>
          </div>
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  )
}
