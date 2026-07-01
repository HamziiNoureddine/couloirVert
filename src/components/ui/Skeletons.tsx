interface Props {
  rows?: number;
  cols?: number;
  className?: string;
}

export function SkeletonRow({ cols = 5, className = '' }: Props) {
  return (
    <tr className={className}>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`card p-6 space-y-3 ${className}`}>
      <div className="skeleton h-5 w-1/3 rounded" />
      <div className="skeleton h-4 w-2/3 rounded" />
      <div className="skeleton h-4 w-1/2 rounded" />
    </div>
  );
}

export function SkeletonInput({ className = '' }: { className?: string }) {
  return <div className={`skeleton h-10 rounded-lg ${className}`} />;
}
