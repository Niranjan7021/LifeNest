const pad = (n) => String(n).padStart(2, '0');

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const parseDate = (s) => (s ? new Date(String(s).length <= 10 ? `${s}T00:00:00` : s) : null);

export const fmtDate = (s) =>
  s ? parseDate(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const fmtDateTime = (s) =>
  s
    ? parseDate(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : '—';

// Whole days from today to a date (negative = in the past).
export const daysFrom = (s) => Math.round((parseDate(String(s).slice(0, 10)) - parseDate(todayStr())) / 86400000);

export const relDays = (n) =>
  n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? `in ${n} days` : `${-n} days ago`;

export const timeAgo = (s) => {
  const mins = Math.round((Date.now() - parseDate(s)) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`;
  return `${Math.round(mins / 1440)} d ago`;
};

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const fmtMoney = (n) => money.format(Number(n) || 0);
export const fmtQty = (n) => Number(Number(n).toFixed(2)).toString();
