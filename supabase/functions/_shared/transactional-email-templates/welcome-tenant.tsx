/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Hr, Html, Preview, Section, Text, Heading,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'FiksFlow'
const SITE_URL = 'https://fiksflow.no'

interface WelcomeTenantProps {
  contactName?: string
  companyName?: string
  loginEmail?: string
  tempPassword?: string
  loginUrl?: string
}

const WelcomeTenantEmail = ({
  contactName,
  companyName,
  loginEmail,
  tempPassword,
  loginUrl,
}: WelcomeTenantProps) => {
  const url = loginUrl || `${SITE_URL}/admin/login`
  return (
    <Html lang="nb" dir="ltr">
      <Head />
      <Preview>Velkommen til {SITE_NAME} — systemet ditt er klart</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Velkommen til {SITE_NAME}!</Heading>
          <Text style={text}>
            {contactName ? `Hei ${contactName},` : 'Hei,'}
          </Text>
          <Text style={text}>
            Systemet for <strong>{companyName || 'din bedrift'}</strong> er nå opprettet og klart til bruk.
            Du kan logge inn med detaljene nedenfor og komme i gang med en gang.
          </Text>

          <Section style={credentialBox}>
            <Text style={label}>Innloggings-e-post</Text>
            <Text style={value}>{loginEmail || ''}</Text>
            <Hr style={divider} />
            <Text style={label}>Midlertidig passord</Text>
            <Text style={valueMono}>{tempPassword || ''}</Text>
          </Section>

          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={url} style={button}>Logg inn nå</Button>
          </Section>

          <Text style={text}>
            <strong>Første gang du logger inn</strong> blir du bedt om å sette et nytt passord.
            Etterpå får du en oppstartsguide som tar deg gjennom de viktigste innstillingene:
            bedriftsinformasjon, åpningstider, ansatte og POS-knapper.
          </Text>

          <Hr style={divider} />

          <Text style={smallText}>
            Faktura sendes den 1. i hver måned basert på SMS-bruk og antall avdelinger.
            Har du spørsmål, svar på denne e-posten eller kontakt oss på{' '}
            <a href={SITE_URL} style={link}>{SITE_URL}</a>.
          </Text>

          <Text style={footer}>
            Lykke til!<br />— Teamet i {SITE_NAME}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: WelcomeTenantEmail,
  subject: (d: Record<string, any>) =>
    `Velkommen til FiksFlow — ${d?.companyName || 'systemet ditt'} er klart`,
  displayName: 'Velkomst til ny bedrift',
  previewData: {
    contactName: 'Ola Nordmann',
    companyName: 'Mobilverkstedet AS',
    loginEmail: 'ola@mobilverkstedet.no',
    tempPassword: 'TempPass123!',
    loginUrl: 'https://fiksflow.no/admin/login',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif' }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '26px', fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#334155', lineHeight: '1.6', margin: '0 0 16px' }
const smallText = { fontSize: '13px', color: '#64748b', lineHeight: '1.5', margin: '16px 0' }
const credentialBox = {
  backgroundColor: '#f1f5f9',
  border: '1px solid #e2e8f0',
  borderRadius: '10px',
  padding: '20px',
  margin: '24px 0',
}
const label = { fontSize: '12px', color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '0.05em', margin: '0 0 4px', fontWeight: 600 }
const value = { fontSize: '15px', color: '#0f172a', fontWeight: 600, margin: '0 0 12px' }
const valueMono = { fontSize: '16px', color: '#0f172a', fontWeight: 700, fontFamily: 'ui-monospace, Menlo, Consolas, monospace', margin: '0', letterSpacing: '0.02em' }
const divider = { border: 'none', borderTop: '1px solid #e2e8f0', margin: '12px 0' }
const button = {
  backgroundColor: '#0ea5e9',
  color: '#ffffff',
  padding: '12px 28px',
  borderRadius: '8px',
  fontSize: '15px',
  fontWeight: 600,
  textDecoration: 'none',
  display: 'inline-block',
}
const link = { color: '#0ea5e9', textDecoration: 'underline' }
const footer = { fontSize: '13px', color: '#64748b', margin: '24px 0 0' }
