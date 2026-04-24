/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as repairStatusUpdate } from './repair-status-update.tsx'
import { template as welcomeTenant } from './welcome-tenant.tsx'
import { template as invoiceIssued } from './invoice-issued.tsx'
import { template as invoiceReminder } from './invoice-reminder.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'repair-status-update': repairStatusUpdate,
  'welcome-tenant': welcomeTenant,
  'invoice-issued': invoiceIssued,
  'invoice-reminder': invoiceReminder,
}
