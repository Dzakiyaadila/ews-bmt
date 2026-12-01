
import { LayoutTemplate } from 'lucide-react'

export default function PlaceholderPage({
  title,
  description,
}) {
  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
          {title}
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Temporary content */}
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">

        <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-green-50">
          <LayoutTemplate className="size-7 text-primary" />
        </div>

        <h2 className="text-lg font-semibold">
          {title} Content
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Konten halaman ini akan diimplementasikan
          pada fase pengembangan berikutnya.
        </p>

        <span className="mt-5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
          Development in Progress
        </span>
      </div>

    </div>
  )
}
