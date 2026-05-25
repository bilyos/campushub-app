import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/fr'

dayjs.extend(relativeTime)
dayjs.locale('fr')

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined, format = 'DD MMM YYYY') {
  if (!date) return '—'
  return dayjs(date).format(format)
}

export function formatDateTime(date: string | Date | null | undefined) {
  return formatDate(date, 'DD MMM YYYY, HH:mm')
}

export function fromNow(date: string | Date | null | undefined) {
  if (!date) return '—'
  return dayjs(date).fromNow()
}

export function formatCurrency(amount: number, currency = 'XOF', locale = 'fr-FR') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(value: number, locale = 'fr-FR') {
  return new Intl.NumberFormat(locale).format(value)
}

export function initials(name: string | null | undefined): string {
  if (!name) return '??'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export function generateMatricule(year = new Date().getFullYear(), seq = 1): string {
  return `CH-${year}-${String(seq).padStart(4, '0')}`
}

export function debounce<T extends (...args: never[]) => unknown>(fn: T, delay = 300) {
  let id: ReturnType<typeof setTimeout> | undefined
  return (...args: Parameters<T>) => {
    if (id) clearTimeout(id)
    id = setTimeout(() => fn(...args), delay)
  }
}

export function sleep(ms: number) {
  return new Promise<void>((res) => setTimeout(res, ms))
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function gradeAppreciation(avg: number): { label: string; tone: 'success' | 'info' | 'warning' | 'danger' } {
  if (avg >= 16) return { label: 'Excellent', tone: 'success' }
  if (avg >= 14) return { label: 'Très Bien', tone: 'success' }
  if (avg >= 12) return { label: 'Bien', tone: 'info' }
  if (avg >= 10) return { label: 'Passable', tone: 'warning' }
  return { label: 'Insuffisant', tone: 'danger' }
}
