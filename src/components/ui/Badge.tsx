interface BadgeProps {
  label: string;
  variant?: 'income' | 'expense' | 'neutral' | string;
  className?: string;
}

export default function Badge({ label, variant = 'neutral', className = '' }: BadgeProps) {
  const colors: Record<string, string> = {
    income: 'bg-emerald-100 text-emerald-700',
    expense: 'bg-rose-100 text-rose-700',
    neutral: 'bg-gray-100 text-gray-700',
    payment: 'bg-rose-100 text-rose-700',
    collection: 'bg-emerald-100 text-emerald-700',
    meeting: 'bg-blue-100 text-blue-700',
    reminder: 'bg-amber-100 text-amber-700',
    other: 'bg-gray-100 text-gray-700',
  };

  const color = colors[variant] ?? 'bg-gray-100 text-gray-700';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color} ${className}`}>
      {label}
    </span>
  );
}
