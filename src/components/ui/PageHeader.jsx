import { useTypewriter } from "../../hooks/useTypewriter";

/** Page title; the subtitle types itself out once. */
export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  const { text, done } = useTypewriter(subtitle ? [subtitle] : [], { loop: false, typeSpeed: 22, startDelay: 250 });
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-semibold tracking-[0.22em] text-cyan uppercase">{eyebrow}</p>}
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">{title}</h1>
        {subtitle && (
          <p className="mt-2 min-h-[1.5rem] text-mist-400" aria-label={subtitle}>
            <span aria-hidden="true">{text}</span>
            {!done && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-blink bg-cyan" aria-hidden="true" />}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
