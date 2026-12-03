// Small date helpers. Dates are stored in SQLite as text: YYYY-MM-DD.

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// Returns today's date as YYYY-MM-DD (used as the form default).
export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Accepts YYYY-MM-DD and checks that the date really exists (e.g. 2026-02-31 is rejected).
export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// Turns 2026-03-08 into something friendlier, like "8 Mar 2026".
export function formatDate(value) {
  if (!isValidDate(value)) {
    return value;
  }

  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}
