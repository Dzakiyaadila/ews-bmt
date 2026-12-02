export default function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >

      <span className="sr-only">
        Memuat halaman...
      </span>

      {/* Heading skeleton */}
      <div className="space-y-3">

        <div className="h-8 w-52 rounded-lg bg-slate-200 motion-safe:animate-pulse" />

        <div className="h-4 w-full max-w-md rounded bg-slate-200 motion-safe:animate-pulse" />

      </div>

      {/* Card skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-xl border border-border bg-white p-5"
          >

            <div className="flex items-center justify-between">

              <div className="h-4 w-24 rounded bg-slate-200 motion-safe:animate-pulse" />

              <div className="size-10 rounded-lg bg-green-50 motion-safe:animate-pulse" />

            </div>

            <div className="h-7 w-32 max-w-full rounded-lg bg-slate-200 motion-safe:animate-pulse" />

            <div className="h-3 w-28 rounded bg-slate-100 motion-safe:animate-pulse" />

          </div>
        ))}

      </div>

      {/* Main content skeleton */}
      <div className="rounded-xl border border-border bg-white p-6">

        <div className="h-5 w-48 rounded bg-slate-200 motion-safe:animate-pulse" />

        <div className="mt-6 flex h-[240px] items-end gap-4 rounded-lg bg-slate-50 p-5">

          {[35, 55, 42, 75, 60, 90].map(
            (height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-md bg-slate-200 motion-safe:animate-pulse"
                style={{
                  height: `${height}%`,
                }}
              />
            )
          )}

        </div>

      </div>

      <p className="text-center text-xs text-muted-foreground">
        Memuat halaman...
      </p>

    </div>
  )
}
