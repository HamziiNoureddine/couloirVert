import { type Statut } from '../../types';

interface Props {
  statut: Statut;
  size?: 'sm' | 'md' | 'lg';
}

const CONFIG: Record<Statut, { label: string; className: string; dot: string }> = {
  EN_ETUDE: {
    label: 'En Étude',
    className: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    dot: 'bg-amber-400',
  },
  SOUMIS: {
    label: 'Soumis',
    className: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    dot: 'bg-blue-400',
  },
  EN_COURS: {
    label: 'En Cours',
    className: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    dot: 'bg-violet-400',
  },
  APPROUVE: {
    label: 'Approuvée',
    className: 'bg-green-50 text-green-700 ring-1 ring-green-200',
    dot: 'bg-green-400',
  },
  REJETE: {
    label: 'Rejetée',
    className: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    dot: 'bg-red-400',
  },
};

export default function StatutBadge({ statut, size = 'md' }: Props) {
  const cfg = CONFIG[statut] ?? CONFIG['EN_ETUDE'];
  const padding = size === 'sm'
    ? 'px-2 py-0.5 text-xs'
    : size === 'md'
      ? 'px-3 py-1 text-xs'
      : 'px-4 py-1.5 text-sm';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide ${padding} ${cfg.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
      {cfg.label}
    </span>
  );
}
