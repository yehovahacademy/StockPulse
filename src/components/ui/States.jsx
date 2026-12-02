import Icon from "./Icon";

export function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-label="Loading">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Skeleton({ className = "h-4 w-full" }) {
  // <span> so it's valid inside text elements like <p>
  return <span className={`skeleton block ${className}`} aria-hidden="true" />;
}

export function SkeletonRows({ rows = 5 }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry, compact = false }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? "gap-2 py-8" : "gap-3 py-14"}`}>
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-down/10 text-down">
        <Icon name="alert" />
      </span>
      <div>
        <p className="font-semibold text-fg">Couldn't load this</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-mist-400">{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-ghost mt-1 !py-2 text-sm">
          <Icon name="refresh" className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = "inbox", title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-violet/10" />
        <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-line bg-ink-800 text-violet">
          <Icon name={icon} className="h-6 w-6" />
        </span>
      </div>
      <div>
        <p className="font-semibold text-fg">{title}</p>
        {message && <p className="mx-auto mt-1 max-w-sm text-sm text-mist-400">{message}</p>}
      </div>
      {action}
    </div>
  );
}
