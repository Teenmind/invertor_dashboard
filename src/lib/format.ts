export function formatDate(value: string | null | undefined): string {
  if (!value) return 'No snapshot yet'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Invalid timestamp' : date.toLocaleString()
}
