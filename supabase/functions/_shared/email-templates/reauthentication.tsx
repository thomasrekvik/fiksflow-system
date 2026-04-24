/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { normalizeLang, translations } from './translations.ts'
import { EmailLayout, sharedStyles as s } from './layout.tsx'

interface ReauthenticationEmailProps {
  token: string
  siteName?: string
  language?: string
}

export const ReauthenticationEmail = ({ token, siteName = 'verksted', language }: ReauthenticationEmailProps) => {
  const lang = normalizeLang(language)
  const t = translations[lang].reauthentication
  return (
    <EmailLayout lang={lang} preview={t.preview} siteName={siteName}>
      <Text style={s.h1}>{t.heading}</Text>
      <Text style={s.text}>{t.body}</Text>
      <Text style={s.codeBox}>{token}</Text>
      <Text style={s.hint}>{t.footer}</Text>
    </EmailLayout>
  )
}

export default ReauthenticationEmail
