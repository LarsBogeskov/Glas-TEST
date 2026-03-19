import { CaseStatus } from '@prisma/client'

export function generateCaseNumber(): string {
  const year = new Date().getFullYear()
  const random = Math.floor(Math.random() * 900000) + 100000
  return `BD-${year}-${random}`
}

export const CaseStatusLabels: Record<CaseStatus, string> = {
  RECEIVED: 'Modtaget',
  ASSESSED: 'Vurderet',
  AWAITING_APPROVAL: 'Afventer godkendelse',
  IN_PROGRESS: 'I gang',
  WAITING_PARTS: 'Afventer dele',
  QUALITY_CHECK: 'Kvalitetskontrol',
  READY: 'Klar til afhentning',
  DELIVERED: 'Afleveret',
}

export const CaseStatusOrder: CaseStatus[] = [
  'RECEIVED',
  'ASSESSED',
  'AWAITING_APPROVAL',
  'IN_PROGRESS',
  'WAITING_PARTS',
  'QUALITY_CHECK',
  'READY',
  'DELIVERED',
]

export function getCaseProgress(status: CaseStatus): number {
  const index = CaseStatusOrder.indexOf(status)
  if (index === -1) return 0
  return Math.round(((index + 1) / CaseStatusOrder.length) * 100)
}

export const CaseStatusColors: Record<CaseStatus, string> = {
  RECEIVED: 'bg-gray-100 text-gray-700',
  ASSESSED: 'bg-blue-100 text-blue-700',
  AWAITING_APPROVAL: 'bg-yellow-100 text-yellow-700',
  IN_PROGRESS: 'bg-orange-100 text-orange-700',
  WAITING_PARTS: 'bg-purple-100 text-purple-700',
  QUALITY_CHECK: 'bg-indigo-100 text-indigo-700',
  READY: 'bg-green-100 text-green-700',
  DELIVERED: 'bg-gray-100 text-gray-500',
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return 'Ikke angivet'
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('da-DK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return 'Ikke angivet'
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('da-DK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('da-DK', {
    style: 'currency',
    currency: 'DKK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getIpAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return 'unknown'
}
