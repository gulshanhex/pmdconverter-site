export type PageLanguage = 'en' | 'hi' | 'hi-Latn';
export type LanguageAlternate = { language: 'en' | 'hi'; path: string; label: string };

const installVariants: LanguageAlternate[] = [
  { language: 'en', path: '/tutorials/install-pagemaker-7-windows-10-11/', label: 'English' },
  { language: 'hi', path: '/tutorials/adobe-pagemaker-7-download-install-hindi/', label: 'हिन्दी' },
];

export const articleAlternates = (path: string): LanguageAlternate[] =>
  installVariants.some(item => item.path === path) ? installVariants : [];

export const languageLabel = { en: 'English', hi: 'हिन्दी', 'hi-Latn': 'Hinglish' } as const;
