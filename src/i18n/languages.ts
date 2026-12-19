export type AppLanguageCode = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn';

export interface LanguageOption {
  code: AppLanguageCode;
  nativeName: string;
  englishName: string;
  localeTag: string;
  scriptBadge: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    localeTag: 'en-IN',
    scriptBadge: 'Aa',
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    localeTag: 'ta-IN',
    scriptBadge: 'த',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    localeTag: 'hi-IN',
    scriptBadge: 'हि',
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    localeTag: 'te-IN',
    scriptBadge: 'తె',
  },
  {
    code: 'ml',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    localeTag: 'ml-IN',
    scriptBadge: 'മ',
  },
  {
    code: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    localeTag: 'kn-IN',
    scriptBadge: 'ಕ',
  },
];

export function isSupportedLanguage(code: string): code is AppLanguageCode {
  return SUPPORTED_LANGUAGES.some((item) => item.code === code);
}

export function getLanguageMeta(code: AppLanguageCode): LanguageOption {
  return SUPPORTED_LANGUAGES.find((item) => item.code === code) ?? SUPPORTED_LANGUAGES[0];
}
