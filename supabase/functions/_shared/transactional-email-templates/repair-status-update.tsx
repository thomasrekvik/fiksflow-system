/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Hr, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'verksted'
const SITE_URL = 'https://fiksflow.no'

type Lang = 'nb' | 'en'
const norm = (l?: string): Lang => (l && l.toLowerCase().startsWith('en') ? 'en' : 'nb')

const TEXTS = {
  nb: {
    preview: (status: string) => `Statusoppdatering: ${status}`,
    greeting: (name?: string) => (name ? `Hei ${name},` : 'Hei,'),
    intro: 'Vi har en oppdatering om reparasjonen din:',
    refLabel: 'Referansenummer',
    deviceLabel: 'Enhet',
    statusLabel: 'Ny status',
    noteLabel: 'Melding fra oss',
    button: 'Spor reparasjonen',
    sentBy: 'Sendt av',
    auto: 'Dette er en automatisk melding — vennligst ikke svar på denne e-posten.',
  },
  en: {
    preview: (status: string) => `Status update: ${status}`,
    greeting: (name?: string) => (name ? `Hi ${name},` : 'Hi,'),
    intro: "Here's an update on your repair:",
    refLabel: 'Reference number',
    deviceLabel: 'Device',
    statusLabel: 'New status',
    noteLabel: 'Message from us',
    button: 'Track repair',
    sentBy: 'Sent by',
    auto: 'This is an automated message — please do not reply to this email.',
  },
} as const

interface Props {
  customerName?: string
  referenceNumber?: string
  deviceLabel?: string
  statusLabel?: string
  note?: string
  trackUrl?: string
  language?: string
  siteName?: string
}

const RepairStatusUpdateEmail = ({
  customerName,
  referenceNumber = '00000',
  deviceLabel = '',
  statusLabel = '',
  note,
  trackUrl = SITE_URL,
  language,
  siteName = SITE_NAME,
}: Props) => {
  const lang = norm(language)
  const t = TEXTS[lang]
  return (
    <Html lang={lang} dir="ltr">
      <Head />
      <Preview>{t.preview(statusLabel)}</Preview>
      <Body style={body}>
        <Container style={outer}>
          <Section style={hero}>
            <Text style={heroLogo}>{siteName}</Text>
          </Section>
          <Section style={card}>
            <Text style={h1}>{t.greeting(customerName)}</Text>
            <Text style={text}>{t.intro}</Text>

            <Section style={statusBox}>
              <Text style={statusLabelStyle}>{t.statusLabel}</Text>
              <Text style={statusValue}>{statusLabel}</Text>
            </Section>

            <Section style={metaRow}>
              <Text style={metaLabel}>{t.refLabel}</Text>
              <Text style={metaValue}>#{referenceNumber}</Text>
            </Section>
            {deviceLabel && (
              <Section style={metaRow}>
                <Text style={metaLabel}>{t.deviceLabel}</Text>
                <Text style={metaValue}>{deviceLabel}</Text>
              </Section>
            )}

            {note && (
              <Section style={noteBox}>
                <Text style={noteLabelStyle}>{t.noteLabel}</Text>
                <Text style={noteText}>{note}</Text>
              </Section>
            )}

            <Section style={buttonWrap}>
              <Button style={button} href={trackUrl}>{t.button}</Button>
            </Section>
          </Section>
          <Section style={footerWrap}>
            <Hr style={hr} />
            <Text style={footerText}>
              {t.sentBy} <strong style={{ color: 'hsl(222, 47%, 11%)' }}>{siteName}</strong>
            </Text>
            <Text style={footerSubtle}>{t.auto}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: RepairStatusUpdateEmail,
  subject: (data: Record<string, any>) => {
    const lang = norm(data?.language)
    return lang === 'en'
      ? `Status update: ${data?.statusLabel ?? 'your repair'}`
      : `Statusoppdatering: ${data?.statusLabel ?? 'reparasjonen din'}`
  },
  displayName: 'Statusoppdatering for reparasjon',
  previewData: {
    customerName: 'Ola Nordmann',
    referenceNumber: '12345',
    deviceLabel: 'iPhone 14 Pro',
    statusLabel: 'Klar til henting',
    note: 'Enheten din er ferdig reparert og klar for henting i butikken.',
    trackUrl: 'https://fiksflow.no/spor',
    language: 'nb',
  },
} satisfies TemplateEntry

const body = {
  backgroundColor: '#ffffff',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  margin: 0,
  padding: '24px 12px',
}
const outer = { maxWidth: '560px', margin: '0 auto' }
const hero = {
  background: 'linear-gradient(135deg, hsl(222, 89%, 55%) 0%, hsl(262, 83%, 58%) 100%)',
  borderRadius: '20px 20px 0 0',
  padding: '36px 32px',
  textAlign: 'center' as const,
}
const heroLogo = { color: '#ffffff', fontSize: '22px', fontWeight: 700 as const, letterSpacing: '-0.01em', margin: 0 }
const card = {
  backgroundColor: '#ffffff',
  border: '1px solid hsl(220, 13%, 91%)',
  borderTop: 'none',
  borderRadius: '0 0 20px 20px',
  padding: '36px 32px 32px',
  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
}
const h1 = { fontSize: '20px', fontWeight: 700 as const, color: 'hsl(222, 47%, 11%)', margin: '0 0 8px' }
const text = { fontSize: '15px', color: 'hsl(220, 9%, 35%)', lineHeight: '1.65', margin: '0 0 20px' }
const statusBox = {
  background: 'linear-gradient(135deg, hsla(222, 89%, 55%, 0.08) 0%, hsla(262, 83%, 58%, 0.08) 100%)',
  border: '1px solid hsla(222, 89%, 55%, 0.2)',
  borderRadius: '14px',
  padding: '18px 20px',
  margin: '0 0 20px',
}
const statusLabelStyle = { fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: 'hsl(220, 9%, 46%)', margin: '0 0 6px', fontWeight: 600 as const }
const statusValue = { fontSize: '20px', fontWeight: 700 as const, color: 'hsl(222, 89%, 45%)', margin: 0, letterSpacing: '-0.01em' }
const metaRow = { display: 'flex', justifyContent: 'space-between', padding: '10px 4px', borderBottom: '1px solid hsl(220, 13%, 94%)', margin: 0 }
const metaLabel = { fontSize: '13px', color: 'hsl(220, 9%, 50%)', margin: 0 }
const metaValue = { fontSize: '13px', color: 'hsl(222, 47%, 11%)', fontWeight: 600 as const, margin: 0 }
const noteBox = { padding: '14px 16px', backgroundColor: 'hsl(220, 14%, 96%)', borderRadius: '10px', margin: '20px 0 0' }
const noteLabelStyle = { fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: 'hsl(220, 9%, 46%)', margin: '0 0 6px', fontWeight: 600 as const }
const noteText = { fontSize: '14px', color: 'hsl(220, 9%, 25%)', lineHeight: '1.6', margin: 0 }
const buttonWrap = { textAlign: 'center' as const, margin: '28px 0 0' }
const button = {
  background: 'linear-gradient(135deg, hsl(222, 89%, 55%) 0%, hsl(262, 83%, 58%) 100%)',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: 600 as const,
  borderRadius: '12px',
  padding: '14px 28px',
  textDecoration: 'none',
  display: 'inline-block',
  boxShadow: '0 4px 12px hsla(222, 89%, 55%, 0.25)',
}
const footerWrap = { padding: '20px 8px 0' }
const hr = { borderColor: 'hsl(220, 13%, 91%)', margin: '0 0 16px' }
const footerText = { fontSize: '13px', color: 'hsl(220, 9%, 46%)', margin: '0 0 4px', textAlign: 'center' as const }
const footerSubtle = { fontSize: '11px', color: 'hsl(220, 9%, 60%)', margin: 0, textAlign: 'center' as const }
