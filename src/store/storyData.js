// src/store/storyData.js
import { translate } from '../i18n';

export const CHARACTERS = {
  commander: {
    id: 'commander',
    avatar: './char_commander.png',
    color: '#00e5ff'
  },
  pilot: {
    id: 'pilot',
    avatar: './char_pilot.png',
    color: '#ffd700'
  },
  ai: {
    id: 'ai',
    avatar: './char_ai.png',
    color: '#00e5ff'
  }
};

export const getCharacterInfo = (lang, speakerKey) => {
  const base = CHARACTERS[speakerKey] || CHARACTERS.commander;
  const localized = translate(lang, `story.characters.${base.id}`);
  return {
    ...base,
    name: localized?.name || base.id.toUpperCase(),
    role: localized?.role || ''
  };
};

export const getIntroSlides = (lang) => {
  const slides = translate(lang, 'story.introSlides') || [];
  const speakers = ['commander', 'ai', 'ai'];
  return slides.map((s, idx) => ({
    ...s,
    speaker: speakers[idx] || 'ai'
  }));
};

export const getOutroSlides = (lang) => {
  const slides = translate(lang, 'story.outroSlides') || [];
  const speakers = ['commander', 'pilot', 'ai'];
  return slides.map((s, idx) => ({
    ...s,
    speaker: speakers[idx] || 'commander'
  }));
};

export const getPilotSupplyLine = (lang, level) =>
  translate(lang, `story.pilotSupplyLines.${level}`) ||
  translate(lang, 'story.pilotSupplyLines.1');

export const getCommanderUnlockLine = (lang, level) =>
  translate(lang, `story.commanderUnlockLines.${level}`) || '';

export const getCommanderVictoryLine = (lang, level) =>
  translate(lang, `story.commanderVictoryLines.${level}`) || '';

export const getCommanderGameOverLine = (lang) =>
  translate(lang, 'story.commanderGameOverLine');

export const getEnemyIntelToast = (lang, key) =>
  translate(lang, `story.enemyIntelToasts.${key}`);

export const getTutorialBattleTip = (lang, key) =>
  translate(lang, `story.tutorialTips.${key}`);

export const getPortalAlertToast = (lang) =>
  translate(lang, 'story.portalAlert');
