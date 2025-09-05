

export const USER_STATUS = {
    ACTIVE: 'online',
    OFFLINE: 'offline',
    SUSPENDED: 'suspended',
    BANNED: 'banned',
    PENDING: 'pending',
    DELETED: 'deleted'
}

export const USER_ROLES = {
    ADMIN: 'admin',
    USER: 'user',
    DEVELOPER: 'developer',
}

export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';
export const TMDB_IMAGE_SIZES = {
  backdrop: ['w300', 'w780', 'w1280', 'original'],
  poster: ['w92', 'w154', 'w185', 'w342', 'w500', 'w780', 'original'],
  profile: ['w45', 'w185', 'h632', 'original'],
  still: ['w92', 'w185', 'w300', 'original'],
};

export const MASTER_ADMIN = 'admin_';

/**
 * Supported languages with display names and locale codes
 * Format: ISO 639-1 language code + ISO 3166-1 country code
 */
export const SUPPORTED_LANGUAGES = {
  'en-US': 'English (United States)',
  'en-GB': 'English (United Kingdom)',
  'es-ES': 'Spanish (Spain)',
  'es-MX': 'Spanish (Mexico)',
  'fr-FR': 'French (France)',
  'fr-CA': 'French (Canada)',
  'de-DE': 'German (Germany)',
  'it-IT': 'Italian (Italy)',
  'pt-BR': 'Portuguese (Brazil)',
  'pt-PT': 'Portuguese (Portugal)',
  'ru-RU': 'Russian (Russia)',
  'zh-CN': 'Chinese (Simplified China)',
  'zh-TW': 'Chinese (Traditional Taiwan)',
  'ja-JP': 'Japanese (Japan)',
  'ko-KR': 'Korean (South Korea)',
  'ar-SA': 'Arabic (Saudi Arabia)',
  'hi-IN': 'Hindi (India)',
  'bn-IN': 'Bengali (India)',
  'pa-IN': 'Punjabi (India)',
  'tr-TR': 'Turkish (Turkey)',
  'nl-NL': 'Dutch (Netherlands)',
  'sv-SE': 'Swedish (Sweden)',
  'fi-FI': 'Finnish (Finland)',
  'da-DK': 'Danish (Denmark)',
  'no-NO': 'Norwegian (Norway)',
  'pl-PL': 'Polish (Poland)',
  'uk-UA': 'Ukrainian (Ukraine)',
  'cs-CZ': 'Czech (Czech Republic)',
  'hu-HU': 'Hungarian (Hungary)',
  'ro-RO': 'Romanian (Romania)',
  'el-GR': 'Greek (Greece)',
  'th-TH': 'Thai (Thailand)',
  'vi-VN': 'Vietnamese (Vietnam)',
  'id-ID': 'Indonesian (Indonesia)',
  'ms-MY': 'Malay (Malaysia)',
  'he-IL': 'Hebrew (Israel)',
  'fa-IR': 'Persian (Iran)'
};

export const SupportedLanguages = Object.keys(SUPPORTED_LANGUAGES);

export const DEFAULT_LANGUAGE = SupportedLanguages[0] //ENGLISH
