/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import { Button, Section, Text } from 'npm:@react-email/components@0.0.22'
import { normalizeLang, translations } from './translations.ts'
import { EmailLayout, sharedStyles as s } from './layout.tsx'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
  language?: string
}

export const MagicLinkEmail = ({ siteName, confirmationUrl, language }: MagicLinkEmailProps) => {
  const lang = normalizeLang(language)
  const t = translations[lang].magiclink
  return (
    <EmailLayout lang={lang} preview={t.preview(siteName)} siteName={siteName}>
      <Text style={s.h1}>{t.heading}</Text>
      <Text style={s.text}>{t.body(siteName)}</Text>
      <Section style={s.buttonWrap}>
        <Button style={s.button} href={confirmationUrl}>{t.button}</Button>
      </Section>
      <Text style={s.hint}>{t.footer}</Text>
    </EmailLayout>
  )
}

export default MagicLinkEmail
