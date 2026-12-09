import {
  Banknote,
  Building2,
  UserCheck,
  Wallet,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function SummaryCards({ totals, policyCount }) {
  const cards = [
    {
      label: 'Total Sell Amount',
      value: formatINR(totals.prem),
      icon: Banknote,
      accent: 'border-l-[#0B4696]',
      iconBg: 'bg-[#EAF1FA] text-[#0B4696]',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Total Purchase',
      value: formatINR(totals.purchase ?? 0),
      icon: Building2,
      accent: 'border-l-[#0B4696]',
      iconBg: 'bg-[#EAF1FA] text-[#0B4696]',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Total Profit',
      value: formatINR(totals.profit ?? totals.cc),
      icon: UserCheck,
      accent: 'border-l-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
      valueColor: 'text-emerald-700',
    },
    {
      label: 'Payment Received',
      value: formatINR(totals.pay),
      icon: Wallet,
      accent: 'border-l-[#EA6A00]',
      iconBg: 'bg-[#FFF3E6] text-[#EA6A00]',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Due to Sales',
      value: formatINR(totals.due),
      icon: AlertCircle,
      accent: 'border-l-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
      valueColor: 'text-rose-700',
    },
    {
      label: 'Total Policies',
      value: String(policyCount),
      icon: FileText,
      accent: 'border-l-slate-400',
      iconBg: 'bg-slate-100 text-slate-700',
      valueColor: 'text-slate-900',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`bg-white rounded-xl border border-slate-200 border-l-4 ${card.accent} p-4 shadow-xs`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">
                {card.label}
              </span>
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <div
              className={`mt-2 text-lg sm:text-2xl font-bold tracking-tight tabular-nums ${card.valueColor}`}
            >
              {card.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}
