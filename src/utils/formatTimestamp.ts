import { Timestamp } from 'firebase/firestore';

export const formatTimestamp = (ts: Timestamp | null | undefined): string => {
  if (!ts) return '—';
  const date = ts.toDate();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatShortDate = (ts: Timestamp | null | undefined): string => {
  if (!ts) return '—';
  const date = ts.toDate();
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatDuration = (startTs: Timestamp, endTs: Timestamp | null): string => {
  if (!endTs) return '—';
  const start = startTs.toDate().getTime();
  const end = endTs.toDate().getTime();
  const diffMs = end - start;
  const mins = Math.floor(diffMs / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);
  return `${mins}m ${secs}s`;
};

export const formatTimer = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};
