import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })
export const formatCount = new Intl.NumberFormat('en').format

export function timeAgo(iso: string) {
  const timestamp = new Date(iso).getTime()
  if (!Number.isFinite(timestamp)) return ''
  const seconds = Math.round((timestamp - Date.now()) / 1000)
  if (Math.abs(seconds) < 60) return relativeTime.format(seconds, 'second')
  if (Math.abs(seconds) < 3600) return relativeTime.format(Math.trunc(seconds / 60), 'minute')
  if (Math.abs(seconds) < 86400) return relativeTime.format(Math.trunc(seconds / 3600), 'hour')
  return relativeTime.format(Math.trunc(seconds / 86400), 'day')
}
