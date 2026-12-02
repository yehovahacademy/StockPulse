import { EmptyState, ErrorState, Skeleton } from "./ui/States";
import Icon from "./ui/Icon";

const ago = (iso) => {
  if (!iso) return "";
  const s = Math.max((Date.now() - new Date(iso).getTime()) / 1000, 0);
  if (s < 3600) return `${Math.max(Math.round(s / 60), 1)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};

/** True when the server says news/insights aren't configured (no Finnhub key yet). */
export const needsFinnhubKey = (error) => typeof error === "string" && /finnhub/i.test(error);

/** Headlines with thumbnail, source and age. Links open in a new tab. */
export default function NewsList({ items = [], loading, error, onRetry, rows = 5, emptyText = "No recent headlines." }) {
  if (loading && !items.length) {
    return (
      <div className="space-y-4 p-5">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-16 w-24 shrink-0 !rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (needsFinnhubKey(error)) {
    return <EmptyState icon="inbox" title="News isn't switched on yet" message="Add a Finnhub API key on the server (FINNHUB_API_KEY) to see live headlines here." />;
  }
  if (error) return <ErrorState message={error} onRetry={onRetry} compact />;
  if (!items.length) return <EmptyState icon="inbox" title="Nothing new" message={emptyText} />;

  return (
    <ul className="divide-y divide-line">
      {items.slice(0, rows).map((n) => (
        <li key={n.id ?? n.url}>
          <a href={n.url} target="_blank" rel="noopener noreferrer" className="group flex gap-3.5 px-5 py-3.5 transition-colors hover:bg-fg/[0.03]">
            {n.image ? (
              <img src={n.image} alt="" loading="lazy" className="h-16 w-24 shrink-0 rounded-xl border border-line bg-ink-700 object-cover" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
            ) : (
              <span className="grid h-16 w-24 shrink-0 place-items-center rounded-xl border border-line bg-ink-700 text-mist-500">
                <Icon name="inbox" className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm leading-snug font-medium text-fg group-hover:text-cyan">{n.headline}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-mist-500">
                <span className="truncate">{n.source}</span>
                {n.publishedAt && <span aria-hidden="true">·</span>}
                <span className="shrink-0">{ago(n.publishedAt)}</span>
                <Icon name="arrowRight" className="ml-auto h-3.5 w-3.5 shrink-0 -rotate-45 opacity-0 transition-opacity group-hover:opacity-100" />
              </p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
