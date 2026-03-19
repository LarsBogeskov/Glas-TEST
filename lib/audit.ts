import { prisma } from './prisma'

interface AuditOptions {
  userId?: string
  action: string
  entity?: string
  entityId?: string
  details?: Record<string, unknown>
  ipAddress?: string
}

export async function createAuditLog(options: AuditOptions): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: options.userId,
        action: options.action,
        entity: options.entity,
        entityId: options.entityId,
        details: options.details ? JSON.stringify(options.details) : null,
        ipAddress: options.ipAddress,
      },
    })
  } catch (error) {
    // Audit log should never crash the main flow
    console.error('Failed to create audit log:', error)
  }
}

export const AuditActions = {
  // Auth
  LOGIN: 'AUTH_LOGIN',
  LOGOUT: 'AUTH_LOGOUT',
  REGISTER: 'AUTH_REGISTER',
  PASSWORD_CHANGED: 'AUTH_PASSWORD_CHANGED',

  // Cases
  CASE_CREATED: 'CASE_CREATED',
  CASE_UPDATED: 'CASE_UPDATED',
  CASE_STATUS_CHANGED: 'CASE_STATUS_CHANGED',
  CASE_VIEWED: 'CASE_VIEWED',

  // Appointments
  APPOINTMENT_CREATED: 'APPOINTMENT_CREATED',
  APPOINTMENT_UPDATED: 'APPOINTMENT_UPDATED',
  APPOINTMENT_CANCELLED: 'APPOINTMENT_CANCELLED',
  APPOINTMENT_CONFIRMED: 'APPOINTMENT_CONFIRMED',

  // Work orders
  WORK_ORDER_CREATED: 'WORK_ORDER_CREATED',
  WORK_ORDER_APPROVED: 'WORK_ORDER_APPROVED',
  WORK_ORDER_REJECTED: 'WORK_ORDER_REJECTED',

  // Quotes
  QUOTE_CREATED: 'QUOTE_CREATED',
  QUOTE_UPDATED: 'QUOTE_UPDATED',
  QUOTE_DELETED: 'QUOTE_DELETED',
  QUOTE_VIEWED: 'QUOTE_VIEWED',

  // Admin
  CAPACITY_UPDATED: 'CAPACITY_UPDATED',
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
  USER_DELETED: 'USER_DELETED',

  // GDPR
  GDPR_CONSENT_GIVEN: 'GDPR_CONSENT_GIVEN',
  GDPR_CONSENT_WITHDRAWN: 'GDPR_CONSENT_WITHDRAWN',
  GDPR_DATA_EXPORTED: 'GDPR_DATA_EXPORTED',
  GDPR_DATA_DELETED: 'GDPR_DATA_DELETED',
  GDPR_REQUEST_SUBMITTED: 'GDPR_REQUEST_SUBMITTED',

  // Chat
  CHAT_SESSION_STARTED: 'CHAT_SESSION_STARTED',
  CHAT_AI_CONSENT_GIVEN: 'CHAT_AI_CONSENT_GIVEN',
} as const

export type AuditAction = (typeof AuditActions)[keyof typeof AuditActions]
