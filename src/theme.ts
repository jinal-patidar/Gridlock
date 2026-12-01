import { ThemeKey } from './types';

export const THEME_PALETTES: Record<ThemeKey, { accent: string; border: string; bgCard: string; name: string }> = {
  amber_gold: {
    accent: '#E5A93C',
    border: 'rgba(229, 169, 60, 0.25)',
    bgCard: '#141414',
    name: 'Obsidian x Amber Gold',
  },
  acid_lime: {
    accent: '#D7F45B',
    border: 'rgba(215, 244, 91, 0.25)',
    bgCard: '#24271D',
    name: 'Midnight x Acid Lime',
  },
  electric_blue: {
    accent: '#3B82F6',
    border: 'rgba(59, 130, 246, 0.3)',
    bgCard: '#151D2E',
    name: 'Electric Blue',
  },
  cyber_cyan: {
    accent: '#06B6D4',
    border: 'rgba(6, 182, 212, 0.3)',
    bgCard: '#132328',
    name: 'Cyber Cyan',
  },
  crimson_fury: {
    accent: '#EF4444',
    border: 'rgba(239, 68, 68, 0.3)',
    bgCard: '#281717',
    name: 'Crimson Fury',
  },
  monochrome: {
    accent: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.3)',
    bgCard: '#1F1F1F',
    name: 'Stealth Monochrome',
  },
};

export const COLORS = {
  // Deep Obsidian & Dark Charcoal Canvas
  bg: '#0A0A0A',
  bgCard: '#141414',
  bgCardSolid: '#111111',
  bgCardElevated: '#1A1813',
  bgInput: '#0E0E0E',
  border: 'rgba(229, 169, 60, 0.18)',
  borderActive: '#E5A93C',
  
  // Radiant Amber Gold & Warm Bronze Accents (GRIDLOCK Luxury Theme)
  primary: '#E5A93C',
  primaryText: '#0A0A0A',
  accent: '#E5A93C',
  accentGlow: '#F5B842',
  gold: '#E5A93C',
  goldLight: '#FBD57D',
  goldMuted: 'rgba(229, 169, 60, 0.15)',
  secondary: '#9E917F',
  bronzeMuted: '#5C5447',
  
  // Status Accents
  yellow: '#F5B842',
  emerald: '#10B981',
  crimson: '#EF4444',
  purple: '#C084FC',
  
  // Typography
  text: '#FDFCF7',
  textDim: '#B0A493',
  textMuted: '#6C6253',
};

export const FONTS = {
  mono: 'Courier',
};
