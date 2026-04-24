/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Hr, Html, Preview, Section, Text, Heading,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'FiksFlow'

interface InvoiceReminderProps {
  contactName?: string
  companyName?: string
  invoiceNumber?: string
  originalDueDate?: string
  newDueDate?: string
  totalKr?: string
  feeKr?: string
  reminderNumber?: number
  isFinalNotice?: boolean
  pdfUrl?: string
  bankAccount?: string
}

const InvoiceReminderEmail = ({
  contactName,
  companyName,
  invoiceNumber,
  originalDueDate,
  newDueDate,
  totalKr,
  feeKr,
  reminderNumber,
  isFinalNotice,
  pdfUrl,
  bankAccount,
}: InvoiceReminderProps) => {
  const title = isFinalNotice ? 'Inkassovarsel' : `Purring${reminderNumber ? ` #${reminderNumber}` : ''}`
  return (
    <Html lang="nb" dir="ltr">
      <Head />
      <Preview>{title} – faktura {invoiceNumber || ''} – kr {totalKr || ''}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={brandBar}>
            <Heading style={brand}>{SITE_NAME}</Heading>
          </Section>

          <Heading style={h1}>{title}</Heading>
          <Text style={text}>{contactName ? `Hei ${contactName},` : 'Hei,'}</Text>
          <Text style={text}>
            Vi har ikke registrert betaling av faktura <strong>{invoiceNumber}</strong>
            {companyName ? <> til <strong>{companyName}</strong></> : null}, som hadde forfall <strong>{originalDueDate}</strong>.
          </Text>

          {isFinalNotice ? (
            <Text style={warningText}>
              Dette er et formelt inkassovarsel. Dersom faktura ikke er betalt innen <strong>{newDueDate}</strong>,
              kan saken bli oversendt til inkasso uten ytterligere varsel. Det vil da påløpe ytterligere kostnader
              i henhold til inkassoloven.
            </Text>
          ) : (
            <Text style={text}>
              Vennligst betal snarest, og senest innen ny forfallsdato <strong>{newDueDate}</strong>.
            </Text>
          )}

          <Section style={metaBox}>
            <Text style={metaRow}><span style={label}>Fakturanr:</span> <strong>{invoiceNumber}</strong></Text>
            <Text style={metaRow}><span style={label}>Opprinnelig forfall:</span> {originalDueDate}</Text>
            <Text style={metaRow}><span style={label}>Ny forfallsdato:</span> <strong>{newDueDate}</strong></Text>
            {feeKr && feeKr !== '0,00' ? (
              <Text style={metaRow}><span style={label}>Purregebyr:</span> kr {feeKr}</Text>
            ) : null}
            <Hr style={divider} />
            <Text style={totalRow}>Totalt å betale: <strong>kr {totalKr}</strong></Text>
          </Section>

          {pdfUrl ? (
            <Section style={{ textAlign: 'center', margin: '28px 0' }}>
              <Button href={pdfUrl} style={button}>Last ned faktura (PDF)</Button>
            </Section>
          ) : null}

          {bankAccount ? (
            <Text style={smallText}>
              Betal til kontonummer <strong>{bankAccount}</strong>. Merk betalingen med fakturanummer <strong>{invoiceNumber}</strong>.
            </Text>
          ) : null}

          <Hr style={divider} />

          <Text style={smallText}>
            Har du allerede betalt fakturaen, kan du se bort fra denne e-posten. Spørsmål?
            Kontakt oss på <a href="mailto:faktura@fiksflow.no" style={link}>faktura@fiksflow.no</a>.
          </Text>

          <Text style={footer}>Med vennlig hilsen,<br />Teamet i {SITE_NAME}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: InvoiceReminderEmail,
  subject: (d: Record<string, any>) => {
    const prefix = d?.isFinalNotice ? 'Inkassovarsel' : `Purring${d?.reminderNumber ? ` #${d.reminderNumber}` : ''}`
    return `${prefix} – faktura ${d?.invoiceNumber || ''}${d?.totalKr ? ` – kr ${d.totalKr}` : ''}`
  },
  displayName: 'Faktura purring',
  previewData: {
    contactName: 'Ola Nordmann',
    companyName: 'Pondus Badeland',
    invoiceNumber: '2026-1001',
    originalDueDate: '2026-04-15',
    newDueDate: '2026-05-13',
    totalKr: '5 026,00',
    feeKr: '38,00',
    reminderNumber: 1,
    isFinalNotice: false,
    pdfUrl: 'https://fiksflow.no/example.pdf',
    bankAccount: '1234.56.78901',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif' }
const container = { padding: '0 24px 32px', maxWidth: '560px', margin: '0 auto' }
const brandBar = { backgroundColor: '#dc2626', padding: '20px 24px', margin: '0 -24px 24px', borderRadius: '0 0 12px 12px' }
const brand = { color: '#ffffff', fontSize: '22px', fontWeight: 700, margin: 0, letterSpacing: '-0.01em' }
const h1 = { fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: '8px 0 16px' }
const text = { fontSize: '15px', color: '#334155', lineHeight: '1.6', margin: '0 0 16px' }
const warningText = { fontSize: '15px', color: '#991b1b', lineHeight: '1.6', margin: '0 0 16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 14px' }
const smallText = { fontSize: '13px', color: '#64748b', lineHeight: '1.5', margin: '16px 0' }
const metaBox = { backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '18px 20px', margin: '20px 0' }
const metaRow = { fontSize: '14px', color: '#0f172a', margin: '4px 0' }
const totalRow = { fontSize: '16px', color: '#0f172a', margin: '8px 0 0' }
const label = { color: '#64748b', display: 'inline-block', minWidth: '140px' }
const divider = { border: 'none', borderTop: '1px solid #e2e8f0', margin: '12px 0' }
const button = { backgroundColor: '#dc2626', color: '#ffffff', padding: '12px 28px', borderRadius: '8px', fontSize: '15px', fontWeight: 600, textDecoration: 'none', display: 'inline-block' }
const link = { color: '#0ea5e9', textDecoration: 'underline' }
const footer = { fontSize: '13px', color: '#64748b', margin: '24px 0 0' }