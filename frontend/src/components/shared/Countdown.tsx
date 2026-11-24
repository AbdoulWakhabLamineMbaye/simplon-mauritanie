import { useEffect, useState } from "react";

const UNITS = [
  { label: "jours", ms: 86_400_000 },
  { label: "heures", ms: 3_600_000 },
  { label: "min", ms: 60_000 },
  { label: "s", ms: 1000 },
] as const;

function split(remaining: number) {
  let rest = Math.max(0, remaining);
  return UNITS.map((unit) => {
    const value = Math.floor(rest / unit.ms);
    rest -= value * unit.ms;
    return { label: unit.label, value };
  });
}

/** Compte à rebours jusqu'à `to` ; affiche `doneLabel` une fois la date passée. Calculé dans le navigateur. */
export function Countdown({
  to,
  label,
  doneLabel,
}: {
  to: string;
  label: string;
  doneLabel?: string;
}) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null || Number.isNaN(target)) return null;
  if (now >= target) return doneLabel ? <p className="font-bold">{doneLabel}</p> : null;

  return (
    <div aria-live="off">
      {label && <p className="text-sm font-semibold uppercase tracking-wide opacity-80">{label}</p>}
      <div className="mt-2 flex gap-2">
        {split(target - now).map((part) => (
          <span
            key={part.label}
            className="min-w-16 rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur"
          >
            <span className="block font-heading text-2xl font-extrabold tabular-nums">
              {String(part.value).padStart(2, "0")}
            </span>
            <span className="block text-xs opacity-80">{part.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
