import type { LucideIcon } from "lucide-react";
import {TrendingUp} from "lucide-react";
import { formatCurrency } from "../../utils/format";

interface Props {
  title: string;
  amount: number;
  icon: LucideIcon;
  color: string;
  description?: string;
}

export default function StatCard({
  title,
  amount,
  icon: Icon,
  color,
  description,
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {formatCurrency(amount)}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-xs text-slate-500">
        <TrendingUp size={14} />
        {description ?? "Calculated from recorded data"}
      </div>
    </div>
  );
}