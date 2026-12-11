const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 })

export const formatPrice = (amount: number) => rupees.format(amount)

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export const dayOfMonth = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit' })
export const monthShort = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()
export const timeOfDay = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

/** "datetime-local" inputs need "YYYY-MM-DDTHH:mm" in local time. */
export function toDateTimeLocal(iso: string) {
  const date = new Date(iso)
  const offsetMs = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}
