// Shared translations for auth email templates.
// Supported languages: 'nb' (Norwegian Bokmål) and 'en' (English).

export type Lang = 'nb' | 'en'

export const normalizeLang = (l?: string | null): Lang => {
  if (!l) return 'nb'
  const lower = l.toLowerCase()
  if (lower.startsWith('en')) return 'en'
  return 'nb'
}

export const translations = {
  nb: {
    htmlLang: 'nb',
    subjects: {
      signup: 'Bekreft e-postadressen din',
      invite: 'Du har blitt invitert',
      magiclink: 'Innloggingslenken din',
      recovery: 'Tilbakestill passordet ditt',
      email_change: 'Bekreft ny e-postadresse',
      reauthentication: 'Bekreftelseskoden din',
    },
    signup: {
      preview: (siteName: string) => `Bekreft e-postadressen din for ${siteName}`,
      heading: 'Bekreft e-postadressen din',
      thanks: 'Takk for at du registrerte deg hos',
      confirmIntro: 'Bekreft e-postadressen din (',
      confirmIntroEnd: ') ved å klikke på knappen under:',
      button: 'Bekreft e-post',
      footer: 'Hvis du ikke opprettet en konto, kan du trygt se bort fra denne e-posten.',
    },
    recovery: {
      preview: (siteName: string) => `Tilbakestill passordet for ${siteName}`,
      heading: 'Tilbakestill passordet',
      body: (siteName: string) =>
        `Vi mottok en forespørsel om å tilbakestille passordet ditt for ${siteName}. Klikk på knappen under for å velge et nytt passord.`,
      button: 'Tilbakestill passord',
      footer:
        'Hvis du ikke ba om å tilbakestille passordet, kan du trygt se bort fra e-posten. Passordet ditt vil ikke endres.',
    },
    magiclink: {
      preview: (siteName: string) => `Innloggingslenken din for ${siteName}`,
      heading: 'Innloggingslenken din',
      body: (siteName: string) =>
        `Klikk på knappen under for å logge inn på ${siteName}. Lenken utløper snart.`,
      button: 'Logg inn',
      footer: 'Hvis du ikke ba om denne lenken, kan du trygt se bort fra e-posten.',
    },
    invite: {
      preview: (siteName: string) => `Du har blitt invitert til ${siteName}`,
      heading: 'Du har blitt invitert',
      bodyStart: 'Du har blitt invitert til å bli med i',
      bodyEnd: '. Klikk på knappen under for å godta invitasjonen og opprette kontoen din.',
      button: 'Godta invitasjon',
      footer: 'Hvis du ikke ventet denne invitasjonen, kan du trygt se bort fra e-posten.',
    },
    email_change: {
      preview: (siteName: string) => `Bekreft endring av e-post for ${siteName}`,
      heading: 'Bekreft endring av e-post',
      bodyStart: (siteName: string) =>
        `Du ba om å endre e-postadressen din for ${siteName} fra `,
      bodyMiddle: ' til ',
      bodyEnd: '.',
      confirm: 'Klikk på knappen under for å bekrefte endringen:',
      button: 'Bekreft endring',
      footer: 'Hvis du ikke ba om denne endringen, bør du sikre kontoen din umiddelbart.',
    },
    reauthentication: {
      preview: 'Bekreftelseskoden din',
      heading: 'Bekreft identiteten din',
      body: 'Bruk koden under for å bekrefte identiteten din:',
      footer:
        'Koden utløper snart. Hvis du ikke ba om dette, kan du trygt se bort fra denne e-posten.',
    },
  },
  en: {
    htmlLang: 'en',
    subjects: {
      signup: 'Confirm your email',
      invite: "You've been invited",
      magiclink: 'Your login link',
      recovery: 'Reset your password',
      email_change: 'Confirm your new email',
      reauthentication: 'Your verification code',
    },
    signup: {
      preview: (siteName: string) => `Confirm your email for ${siteName}`,
      heading: 'Confirm your email address',
      thanks: 'Thanks for signing up for',
      confirmIntro: 'Please confirm your email address (',
      confirmIntroEnd: ') by clicking the button below:',
      button: 'Confirm email',
      footer: "If you didn't create an account, you can safely ignore this email.",
    },
    recovery: {
      preview: (siteName: string) => `Reset your password for ${siteName}`,
      heading: 'Reset your password',
      body: (siteName: string) =>
        `We received a request to reset your password for ${siteName}. Click the button below to choose a new password.`,
      button: 'Reset password',
      footer:
        "If you didn't request a password reset, you can safely ignore this email. Your password won't be changed.",
    },
    magiclink: {
      preview: (siteName: string) => `Your login link for ${siteName}`,
      heading: 'Your login link',
      body: (siteName: string) =>
        `Click the button below to sign in to ${siteName}. This link will expire shortly.`,
      button: 'Sign in',
      footer: "If you didn't request this link, you can safely ignore this email.",
    },
    invite: {
      preview: (siteName: string) => `You've been invited to join ${siteName}`,
      heading: "You've been invited",
      bodyStart: "You've been invited to join",
      bodyEnd: '. Click the button below to accept the invitation and create your account.',
      button: 'Accept invitation',
      footer: "If you weren't expecting this invitation, you can safely ignore this email.",
    },
    email_change: {
      preview: (siteName: string) => `Confirm your email change for ${siteName}`,
      heading: 'Confirm your email change',
      bodyStart: (siteName: string) =>
        `You requested to change your email address for ${siteName} from `,
      bodyMiddle: ' to ',
      bodyEnd: '.',
      confirm: 'Click the button below to confirm the change:',
      button: 'Confirm change',
      footer: "If you didn't request this change, please secure your account immediately.",
    },
    reauthentication: {
      preview: 'Your verification code',
      heading: 'Verify your identity',
      body: 'Use the code below to verify your identity:',
      footer:
        "This code will expire shortly. If you didn't request this, you can safely ignore this email.",
    },
  },
} as const