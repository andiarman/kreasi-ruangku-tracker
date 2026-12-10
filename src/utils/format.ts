export function formatDateNice(dateStr: string): string {
  if (!dateStr) return '-';
  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  return new Date(dateStr).toLocaleDateString('id-ID', options);
}

export function calculateDurationDays(startDate: string, endDate: string): number {
  const d1 = new Date(startDate);
  const d2 = new Date(endDate);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 0;
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
