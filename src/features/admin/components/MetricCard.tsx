import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: number | undefined;
  note: string;
  icon: ReactNode;
  tone?: "sage" | "gold" | "cream" | "rose";
  loading?: boolean;
};

const tones = {
  sage: "bg-secondary/15 text-primary",
  gold: "bg-accent/20 text-primary",
  cream: "bg-base-200 text-primary",
  rose: "bg-error/10 text-error",
};

export default function MetricCard({ label, value, note, icon, tone = "sage", loading = false }: MetricCardProps) {
  return (
    <article className="card border border-base-300/70 bg-base-100 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="card-body gap-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <span className={"grid size-11 place-items-center rounded-xl " + tones[tone]}>{icon}</span>
          <ArrowUpRight size={15} className="text-base-content/25" />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-base-content/50">{label}</p>
          {loading ? <div className="mt-2 h-9 w-20 animate-pulse rounded-lg bg-base-200" /> : <p className="mt-1 font-serif text-4xl leading-none tracking-tight text-primary">{value ?? 0}</p>}
          <p className="mt-3 text-xs text-base-content/45">{note}</p>
        </div>
      </div>
    </article>
  );
}
