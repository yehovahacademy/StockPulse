import { useCountUp } from "../../hooks/useCountUp";
import Icon from "./Icon";
import { Skeleton } from "./States";

/** KPI tile with a count-up number. `format` turns the animated number into text. */
export default function StatCard({ label, value, format, icon, accent = "violet", sub, loading }) {
  const animated = useCountUp(value);
  const accents = {
    violet: "from-violet/25 text-violet",
    cyan: "from-cyan/25 text-cyan",
    up: "from-up/25 text-up",
    down: "from-down/25 text-down",
    amber: "from-amber/25 text-amber",
  };

  return (
    <div className="stat-card card group relative overflow-hidden p-5 transition-colors hover:border-ink-600">
      <div className={`pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gradient-to-br ${accents[accent]} to-transparent opacity-40 blur-2xl transition-opacity group-hover:opacity-70`} />
      <div className="relative flex items-center justify-between">
        <p className="text-sm font-medium text-mist-400">{label}</p>
        {icon && (
          <span className={`grid h-9 w-9 place-items-center rounded-xl bg-ink-700/70 ${accents[accent].split(" ")[1]}`}>
            <Icon name={icon} className="h-[18px] w-[18px]" />
          </span>
        )}
      </div>
      <div className="relative mt-3">
        {loading ? (
          <Skeleton className="h-8 w-32" />
        ) : (
          <p className="num text-2xl font-semibold tracking-tight text-fg sm:text-[1.7rem]">
            {animated === null ? "—" : format ? format(animated) : Math.round(animated)}
          </p>
        )}
        {sub && <div className="mt-1.5 text-sm">{sub}</div>}
      </div>
    </div>
  );
}
