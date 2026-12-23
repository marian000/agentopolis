import { setDictionary, untranslated, type Language } from './translate';

/** Which language the player chose. It is kept apart from the progress, so both saves share it. */

const KEY = 'agentopolis-language';

function saved(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function wanted(): Language {
  const choice = saved() ?? navigator.language;
  return choice.startsWith('ro') ? 'ro' : 'en';
}

/** Runs before the first screen is loaded. Players of the English version never download the other one. */
export async function loadLanguage() {
  const language = wanted();
  document.documentElement.lang = language;
  if (language === 'ro') setDictionary('ro', (await import('./ro')).default);
  if (import.meta.env.DEV) Object.assign(window, { untranslated });
}

export function chooseLanguage(language: Language) {
  try {
    localStorage.setItem(KEY, language);
  } catch {
    // Without storage the choice cannot be kept, and the page would come back unchanged.
    return;
  }
  window.location.reload();
}
