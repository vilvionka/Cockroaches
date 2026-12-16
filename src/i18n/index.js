// src/i18n/index.js
import { ru } from './ru';
import { en } from './en';

export const LANGUAGES = {
  ru,
  en
};

export const SUPPORTED_LANGS = ['ru', 'en'];

export const detectDefaultLang = () => {
  try {
    const saved = localStorage.getItem('star_swarm_lang');
    if (saved && LANGUAGES[saved]) return saved;
  } catch (e) {
    // ignore
  }

  const ysdkLang = window.ysdk?.environment?.i18n?.lang;
  if (ysdkLang) {
    return ysdkLang.startsWith('ru') ? 'ru' : 'en';
  }

  const navLang = navigator.language || navigator.userLanguage || 'en';
  return navLang.toLowerCase().startsWith('ru') ? 'ru' : 'en';
};

export const translate = (lang, key, params = {}) => {
  const dict = LANGUAGES[lang] || LANGUAGES.en;
  const fallbackDict = LANGUAGES.en;

  const resolvePath = (obj, path) =>
    path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);

  let value = resolvePath(dict, key);
  if (value === undefined) value = resolvePath(fallbackDict, key);
  if (value === undefined) return key;

  if (typeof value === 'string') {
    return value.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? params[k] : `{${k}}`));
  }

  return value;
};
