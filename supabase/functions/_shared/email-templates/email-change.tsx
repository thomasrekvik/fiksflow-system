/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import { Button, Link, Section, Text } from 'npm:@react-email/components@0.0.22'
import { normalizeLang, translations } from './translations.ts'
import { EmailLayout, sharedStyles as s } from './layout.tsx'

interface EmailChangeEmailProps {
  siteName: string
  email: string
  newEmail: string
  confirmationUrl: string
  language?: string
}

export const EmailChangeEmail = ({ siteName, email, newEmail, confirmationUrl, language }: EmailChangeEmailProps) => {
  const lang = normalizeLang(language)
  const t = translations[lang].email_change
  return (
    <EmailLayout lang={lang} preview={t.preview(siteName)} siteName={siteName}>
      <Text style={s.h1}>{t.heading}</Text>
      <Text style={s.text}>
        {t.bodyStart(siteName)}
        <Link href={`mailto:${email}`} style={s.link}>{email}</Link>
        {t.bodyMiddle}
        <Link href={`mailto:${newEmail}`} style={s.link}>{newEmail}</Link>
        {t.bodyEnd}
      </Text>
      <Text style={s.text}>{t.confirm}</Text>
      <Section style={s.buttonWrap}>
        <Button style={s.button} href={confirmationUrl}>{t.button}</Button>
      </Section>
      <Text style={s.hint}>{t.footer}</Text>
    </EmailLayout>
  )
}

export default EmailChangeEmail
