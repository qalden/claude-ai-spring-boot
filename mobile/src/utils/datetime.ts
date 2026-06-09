/**
 * Convert local Date to ISO string in UTC.
 * JavaScript's Date.toISOString() automatically converts local time to UTC.
 * Example: Local 3:00 PM EST (UTC-5) → "2024-02-15T20:00:00Z" (8:00 PM UTC)
 */
export function toUTC(localISOString: string): string {
  return new Date(localISOString).toISOString();
}

export function formatRemindAt(utcString: string): string {
  const date = new Date(utcString);
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return `Today at ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
  if (days === 1) {
    return `Tomorrow at ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isOverdue(utcString: string, status: string): boolean {
  return status === 'PENDING' && new Date(utcString) < new Date();
}

export function formatRelative(utcString: string): string {
  const date = new Date(utcString);
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
