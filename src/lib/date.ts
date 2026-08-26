const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Today as `YYYY-MM-DD` in the viewer's own timezone (not UTC). */
export function todayISO(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export interface DueState {
  overdue: boolean;
  dueToday: boolean;
  label: string;
}

/**
 * ISO dates sort lexicographically, so plain string comparison is enough here
 * and sidesteps timezone drift from parsing into Date.
 */
export function dueState(due: string, done: boolean, today: string): DueState {
  const overdue = !done && !!due && due < today;
  const dueToday = !done && due === today;

  let label: string;
  if (!due) {
    label = 'no deadline';
  } else if (dueToday) {
    label = 'due today';
  } else {
    const [, month, day] = due.split('-');
    const short = `${Number(day)} ${MONTHS[Number(month) - 1]}`;
    label = overdue ? `overdue · ${short}` : short;
  }

  return { overdue, dueToday, label };
}

/** e.g. "Sunday, 23 August" */
export function longDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);
}
