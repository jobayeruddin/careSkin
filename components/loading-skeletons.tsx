import clsx from "clsx";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        "animate-pulse rounded-md bg-surface-secondary motion-reduce:animate-none",
        className,
      )}
    />
  );
}

function HeaderSkeleton({
  title = "w-40",
  subtitle = "w-56",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className={clsx("h-9", title)} />
        <Skeleton className={clsx("h-4", subtitle)} />
      </div>
      <Skeleton className="h-10 w-32 rounded-full" />
    </div>
  );
}

function StatCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="panel p-5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-6" />
          </div>
          <Skeleton className="mt-4 h-10 w-20" />
          <Skeleton className="mt-5 h-1 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function RootSkeleton() {
  return (
    <div className="ambient-glow flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16">
      <span className="size-9 animate-spin rounded-full border-2 border-separator border-t-accent motion-reduce:animate-none" />
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        Loading
      </p>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <HeaderSkeleton />
      <div className="panel p-5">
        <Skeleton className="h-4 w-32" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-8 py-10 lg:py-12">
      <HeaderSkeleton subtitle="w-40" title="w-64" />
      <StatCards />
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-separator px-5 py-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-5 w-44" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
        <ul className="divide-y divide-separator">
          {Array.from({ length: 4 }).map((_, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-3 w-20" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <HeaderSkeleton subtitle="w-64" title="w-40" />
      <div className="panel panel-pad flex flex-col gap-3 sm:flex-row sm:items-end">
        <Skeleton className="h-11 flex-1" />
        <Skeleton className="h-11 w-full sm:w-48" />
        <Skeleton className="h-11 w-full sm:w-40" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="panel overflow-hidden">
            <Skeleton className="aspect-square w-full rounded-none" />
            <div className="flex flex-col gap-3 p-5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-24" />
              <div className="flex flex-col gap-2 border-t border-separator pt-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-3 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-20 rounded-full" />
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-10 w-20 rounded-full" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="panel flex flex-col gap-4 p-6">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-32" />
            <div className="flex flex-col gap-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-5 py-10 lg:py-12">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-9 w-48" />
      {Array.from({ length: 3 }).map((_, section) => (
        <div key={section} className="panel panel-pad flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, field) => (
              <div key={field} className="flex flex-col gap-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-11 w-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
      <Skeleton className="h-11 w-36 rounded-full" />
    </div>
  );
}

export function StudioSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="panel panel-pad flex flex-col gap-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-11 w-full" />
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            </div>
          ))}
        </div>
        <div className="panel panel-pad flex flex-col gap-4 self-start">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="aspect-square w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 rounded-full" />
            <Skeleton className="h-10 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="ambient-glow flex flex-col gap-6 py-10 lg:py-12">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80" />
      </div>
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="panel flex flex-col gap-4 p-6">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-40" />
          <ul className="flex flex-col divide-y divide-separator">
            {Array.from({ length: 3 }).map((_, row) => (
              <li
                key={row}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-52" />
                </div>
                <Skeleton className="h-8 w-24 rounded-full" />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function LoginSkeleton() {
  return (
    <div className="ambient-glow flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-16">
      <Skeleton className="h-10 w-40" />
      <div className="panel panel-pad w-full max-w-md">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-11 w-full" />
          </div>
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
