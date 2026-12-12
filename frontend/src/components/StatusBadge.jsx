const STATUS_STYLES = {
  Open: 'bg-teal-50 text-teal-700 border-teal-200',
  Assigned: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

const PRIORITY_STYLES = {
  Low: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  Medium: 'bg-teal-50 text-teal-700 border-teal-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
};

const ROLE_STYLES = {
  user: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  technician: 'bg-teal-50 text-teal-700 border-teal-200',
  admin: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function StatusBadge({ value }) {
  const style = STATUS_STYLES[value] || 'bg-zinc-100 text-zinc-700 border-zinc-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${style}`}>
      {value}
    </span>
  );
}

export function PriorityBadge({ value }) {
  const style = PRIORITY_STYLES[value] || 'bg-zinc-100 text-zinc-700 border-zinc-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${style}`}>
      {value}
    </span>
  );
}

export function RoleBadge({ value }) {
  const style = ROLE_STYLES[value] || 'bg-zinc-100 text-zinc-700 border-zinc-200';
  const label = value === 'technician' ? 'Specialist' : value === 'admin' ? 'Admin' : 'Member';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${style}`}>
      {label}
    </span>
  );
}
