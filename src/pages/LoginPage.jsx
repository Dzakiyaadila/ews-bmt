
import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('admin@demo.com')
  const [password, setPassword] = useState('demo123')

  function handleSubmit(event) {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      return
    }

    onLogin(email.trim())
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">

      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 shadow-sm">

        <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-green-50">
          <ShieldCheck className="size-8 text-primary" />
        </div>

        <div className="mt-5 text-center">
          <h1 className="text-2xl font-semibold">
            EWS Likuiditas BMT
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Masuk untuk memantau kondisi likuiditas.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5"
        >
          <div className="space-y-2">
            <Label htmlFor="email">
              Email
            </Label>

            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">
              Password
            </Label>

            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Masuk
          </Button>
        </form>

        <div className="mt-6 rounded-lg bg-green-50 p-3 text-center text-xs leading-relaxed text-green-700">
          Mode prototype — autentikasi simulasi.
          Jangan gunakan kredensial asli.
        </div>

      </div>
    </main>
  )
}
