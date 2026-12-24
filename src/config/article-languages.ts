export type PageLanguage = 'en' | 'hi' | 'hi-Latn';
export type LanguageAlternate = { language: PageLanguage | 'x-default'; path: string; label: string };

export const languageLabel = { en: 'English', hi: 'हिन्दी', 'hi-Latn': 'Hinglish' } as const;
export const locales = ['en', 'hi', 'hi-Latn'] as const;
export const localeHubs = {
  en: '/tutorials/',
  hi: '/hi/',
  'hi-Latn': '/hinglish/',
} satisfies Record<PageLanguage, string>;

const installVariants: LanguageAlternate[] = [
  { language: 'en', path: '/tutorials/install-pagemaker-7-windows-10-11/', label: languageLabel.en },
  { language: 'hi', path: '/tutorials/adobe-pagemaker-7-download-install-hindi/', label: languageLabel.hi },
  { language: 'hi-Latn', path: '/tutorials/pagemaker-download-install-kaise-kare/', label: languageLabel['hi-Latn'] },
  { language: 'x-default', path: '/tutorials/install-pagemaker-7-windows-10-11/', label: 'Default' },
];

const troubleshootVariants: LanguageAlternate[] = [
  { language: 'en', path: '/tutorials/pagemaker-7-not-opening-windows-10-11/', label: languageLabel.en },
  { language: 'hi', path: '/tutorials/pagemaker-7-not-opening-windows-10-11-hindi/', label: languageLabel.hi },
  { language: 'hi-Latn', path: '/tutorials/pagemaker-7-not-opening-windows-10-11-hinglish/', label: languageLabel['hi-Latn'] },
  { language: 'x-default', path: '/tutorials/pagemaker-7-not-opening-windows-10-11/', label: 'Default' },
];

export const articleAlternates = (path: string): LanguageAlternate[] =>
  [installVariants, troubleshootVariants].find(group => group.some(item => item.path === path)) ?? [];
