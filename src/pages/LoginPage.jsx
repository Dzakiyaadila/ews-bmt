
// import { useState } from 'react'
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  Info,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import BrandLogo from '@/components/common/BrandLogo'
import { useEffect, useState } from 'react'

const DEMO_EMAIL = 'admin@demo.com'
const DEMO_PASSWORD = 'demo123'

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')


  useEffect(() => {
    document.title = 'Masuk | EWS Likuiditas BMT'
}, [])
  function handleDemoAccount() {
    setEmail(DEMO_EMAIL)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isLoading) return

    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Email dan password wajib diisi.')
      return
    }

    setIsLoading(true)

    try {
      // Simulasi proses autentikasi
      await new Promise((resolve) => {
        setTimeout(resolve, 600)
      })

      const isValid =
        email.trim().toLowerCase() === DEMO_EMAIL &&
        password === DEMO_PASSWORD

      if (!isValid) {
        setError('Email atau password yang Anda masukkan salah.')
        return
      }

      onLogin(DEMO_EMAIL)
    } catch {
      setError('Terjadi kesalahan. Silakan coba kembali.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main
      className="
        relative flex min-h-dvh
        items-center justify-center
        overflow-hidden px-6 py-12
        sm:px-10
      "
      style={{
        background:
          'linear-gradient(135deg, #edf6f0 0%, #f8fafc 52%, #d9efe0 100%)',
      }}
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="
            absolute -left-48 -top-48
            size-[480px] rounded-full
            bg-green-100/50
          "
        />

        <div
          className="
            absolute -left-40 top-1/2
            size-[550px] rounded-full
            border border-green-200/50
          "
        />

        <div
          className="
            absolute -bottom-72 -left-16
            h-[480px] w-[800px]
            rotate-12 rounded-[50%]
            bg-green-100/60
          "
        />

        <div
          className="
            absolute -bottom-40 -right-40
            size-[450px] rounded-full
            bg-green-200/30
          "
        />

        <div
          className="
            absolute -bottom-28 -right-28
            size-[320px] rounded-full
            border border-green-300/40
          "
        />
      </div>

      {/* Main container */}
      <div
        className="
          relative z-10 grid w-full max-w-5xl
          items-center gap-10
          lg:grid-cols-2 lg:gap-20
        "
      >
        {/* Left branding section */}
        <section className="flex flex-col items-center text-center">

          <BrandLogo
            className="
              mb-5 size-20
              lg:mb-7 lg:size-28
            "
          />

          <h1
            className="
              text-2xl font-bold
              tracking-tight text-slate-900
              sm:text-3xl lg:text-[34px]
            "
          >
            EWS Likuiditas BMT
          </h1>

          <div
            className="
              mt-3 space-y-1
              text-sm leading-relaxed text-slate-600
              lg:mt-5 lg:text-base
            "
          >
            <p>Early Warning System</p>
            <p>Pemantauan Likuiditas BMT</p>
          </div>

        </section>

        {/* Right login card */}
        <section
          className="
            mx-auto w-full max-w-[440px]
            rounded-2xl border border-white/80
            bg-white p-7
            shadow-[0_8px_40px_rgba(22,101,52,0.08)]
            sm:p-9
          "
        >
          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Masuk ke Aplikasi
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Silakan login untuk mengakses sistem.
            </p>
          </div>

          {/* Login form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">
                Email
              </Label>

              <div className="relative">
                <Mail
                  className="
                    pointer-events-none absolute
                    left-3 top-1/2 size-[18px]
                    -translate-y-1/2 text-slate-400
                  "
                />

                <Input
                  id="email"
                  type="email"
                  placeholder="Masukkan email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                  }}
                  disabled={isLoading}
                  required
                  className="
                    h-11 rounded-lg
                    border-slate-200 bg-slate-50/50
                    pl-10 text-sm
                    focus-visible:border-primary
                    focus-visible:ring-primary/15
                  "
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">
                Password
              </Label>

              <div className="relative">
                <LockKeyhole
                  className="
                    pointer-events-none absolute
                    left-3 top-1/2 size-[18px]
                    -translate-y-1/2 text-slate-400
                  "
                />

                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  disabled={isLoading}
                  required
                  className="
                    h-11 rounded-lg
                    border-slate-200 bg-slate-50/50
                    pl-10 pr-11 text-sm
                    focus-visible:border-primary
                    focus-visible:ring-primary/15
                  "
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                  aria-pressed={showPassword}
                  onClick={() => {
                    setShowPassword((previous) => !previous)
                  }}
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2 rounded
                    text-slate-400 transition-colors
                    hover:text-slate-700
                  "
                >
                  {showPassword ? (
                    <EyeOff className="size-[18px]" />
                  ) : (
                    <Eye className="size-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="
                  flex items-start gap-2.5
                  rounded-lg border border-red-100
                  bg-red-50 p-3
                  text-sm text-red-700
                "
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="
                h-11 w-full rounded-lg
                bg-primary text-sm font-semibold
                text-white shadow-none
                transition-colors hover:bg-green-800
              "
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                'Masuk'
              )}
            </Button>
          </form>

          {/* Prototype account helper */}
          <div className="mt-6 border-t border-slate-100 pt-5">

            <div className="flex items-start gap-2">
              <Info className="mt-0.5 size-4 shrink-0 text-slate-400" />

              <p className="text-xs leading-relaxed text-slate-500">
                Aplikasi ini masih dalam mode prototype.
                Gunakan akun demo untuk mencoba aplikasi.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDemoAccount}
              disabled={isLoading}
              className="
                mt-3 w-full rounded-lg
                border border-green-200
                bg-green-50 px-4 py-2.5
                text-xs font-semibold text-green-700
                transition-colors hover:bg-green-100
                disabled:opacity-50
              "
            >
              Gunakan Akun Demo
            </button>

          </div>
        </section>
      </div>

      {/* Footer */}
      <footer
        className="
          absolute bottom-5 left-0 right-0
          hidden text-center text-xs
          text-slate-500 lg:block
        "
      >
        EWS BMT · Sistem Pemantauan Risiko Likuiditas
      </footer>
    </main>
  )
}
