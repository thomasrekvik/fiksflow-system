/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import { Button, Link, Section, Text } from 'npm:@react-email/components@0.0.22'
import { normalizeLang, translations } from './translations.ts'
import { EmailLayout, sharedStyles as s } from './layout.tsx'

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
  language?: string
}

export const InviteEmail = ({ siteName, siteUrl, confirmationUrl, language }: InviteEmailProps) => {
  const lang = normalizeLang(language)
  const t = translations[lang].invite
  return (
    <EmailLayout lang={lang} preview={t.preview(siteName)} siteName={siteName}>
      <Text style={s.h1}>{t.heading}</Text>
      <Text style={s.text}>
        {t.bodyStart}{' '}
        <Link href={siteUrl} style={s.link}><strong>{siteName}</strong></Link>
        {t.bodyEnd}
      </Text>
      <Section style={s.buttonWrap}>
        <Button style={s.button} href={confirmationUrl}>{t.button}</Button>
      </Section>
      <Text style={s.hint}>{t.footer}</Text>
    </EmailLayout>
  )
}

export default InviteEmail
