
import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)

    this.state = {
      hasError: false,
    }
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error(
      'EWS BMT application error:',
      error,
      errorInfo
    )
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-dvh items-center justify-center bg-background p-6">

          <section className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">

            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-50">

              <AlertTriangle className="size-8 text-amber-600" />

            </div>

            <h1 className="mt-5 text-xl font-semibold text-slate-900">
              Terjadi Kesalahan
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Aplikasi mengalami kendala yang tidak
              terduga. Silakan muat ulang halaman
              untuk mencoba kembali.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              <RefreshCw className="size-4" />
              Muat Ulang Aplikasi
            </button>

          </section>

        </main>
      )
    }

    return this.props.children
  }
}
