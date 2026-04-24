/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import { type Lang, translations } from './translations.ts'

interface EmailLayoutProps {
  lang: Lang
  preview: string
  siteName: string
  children: React.ReactNode
}

const FOOTER_TEXT = {
  nb: {
    sentBy: 'Sendt av',
    autoMsg: 'Dette er en automatisk melding — vennligst ikke svar på denne e-posten.',
  },
  en: {
    sentBy: 'Sent by',
    autoMsg: 'This is an automated message — please do not reply to this email.',
  },
} as const

export const EmailLayout = ({ lang, preview, siteName, children }: EmailLayoutProps) => {
  const ft = FOOTER_TEXT[lang]
  return (
    <Html lang={translations[lang].htmlLang} dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={outer}>
          {/* Gradient hero band */}
          <Section style={hero}>
            <Text style={heroLogo}>{siteName}</Text>
          </Section>

          {/* Card */}
          <Section style={card}>{children}</Section>

          {/* Footer */}
          <Section style={footerWrap}>
            <Hr style={hr} />
            <Text style={footerText}>
              {ft.sentBy} <strong style={{ color: 'hsl(222, 47%, 11%)' }}>{siteName}</strong>
            </Text>
            <Text style={footerSubtle}>{ft.autoMsg}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const body = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  margin: 0,
  padding: '24px 12px',
}
const outer = { maxWidth: '560px', margin: '0 auto' }
const hero = {
  background:
    'linear-gradient(135deg, hsl(222, 89%, 55%) 0%, hsl(262, 83%, 58%) 100%)',
  borderRadius: '20px 20px 0 0',
  padding: '36px 32px',
  textAlign: 'center' as const,
}
const heroLogo = {
  color: '#ffffff',
  fontSize: '22px',
  fontWeight: 700 as const,
  letterSpacing: '-0.01em',
  margin: 0,
}
const card = {
  backgroundColor: '#ffffff',
  border: '1px solid hsl(220, 13%, 91%)',
  borderTop: 'none',
  borderRadius: '0 0 20px 20px',
  padding: '36px 32px 32px',
  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
}
const footerWrap = { padding: '20px 8px 0' }
const hr = { borderColor: 'hsl(220, 13%, 91%)', margin: '0 0 16px' }
const footerText = {
  fontSize: '13px',
  color: 'hsl(220, 9%, 46%)',
  margin: '0 0 4px',
  textAlign: 'center' as const,
}
const footerSubtle = {
  fontSize: '11px',
  color: 'hsl(220, 9%, 60%)',
  margin: 0,
  textAlign: 'center' as const,
}

// Shared content styles for templates
export const sharedStyles = {
  h1: {
    fontSize: '26px',
    fontWeight: 700 as const,
    color: 'hsl(222, 47%, 11%)',
    margin: '0 0 16px',
    letterSpacing: '-0.02em',
    lineHeight: '1.2',
  },
  text: {
    fontSize: '15px',
    color: 'hsl(220, 9%, 35%)',
    lineHeight: '1.65',
    margin: '0 0 16px',
  },
  link: { color: 'hsl(222, 89%, 55%)', textDecoration: 'underline', fontWeight: 500 as const },
  button: {
    background:
      'linear-gradient(135deg, hsl(222, 89%, 55%) 0%, hsl(262, 83%, 58%) 100%)',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: 600 as const,
    borderRadius: '12px',
    padding: '14px 28px',
    textDecoration: 'none',
    display: 'inline-block',
    boxShadow: '0 4px 12px hsla(222, 89%, 55%, 0.25)',
  },
  buttonWrap: { textAlign: 'center' as const, margin: '28px 0 24px' },
  hint: {
    fontSize: '13px',
    color: 'hsl(220, 9%, 55%)',
    lineHeight: '1.6',
    margin: '24px 0 0',
    padding: '12px 16px',
    backgroundColor: 'hsl(220, 14%, 96%)',
    borderRadius: '10px',
  },
  codeBox: {
    fontFamily: 'Menlo, Consolas, monospace',
    fontSize: '32px',
    fontWeight: 700 as const,
    color: 'hsl(222, 89%, 55%)',
    letterSpacing: '8px',
    textAlign: 'center' as const,
    margin: '24px 0',
    padding: '20px',
    backgroundColor: 'hsl(220, 14%, 96%)',
    borderRadius: '12px',
  },
}
