import { useColorScheme } from 'react-native';

/** Palette de l'application : violet (primaire) + corail (accent). */
export type Couleurs = {
  fond: string;
  surface: string;
  surfaceAlt: string;
  bordure: string;
  texte: string;
  texteSecondaire: string;
  primaire: string;
  surPrimaire: string;
  corail: string;
  surCorail: string;
  succes: string;
  erreur: string;
  avertissement: string;
};

const clair: Couleurs = {
  fond: '#F6F2FC',
  surface: '#FFFFFF',
  surfaceAlt: '#EEE6FB',
  bordure: '#DDD3EE',
  texte: '#1D1530',
  texteSecondaire: '#5B5070',
  primaire: '#6A3FD0',
  surPrimaire: '#FFFFFF',
  corail: '#FF7461',
  surCorail: '#2B0F0A',
  succes: '#16855A',
  erreur: '#C9302C',
  avertissement: '#B4560F',
};

const sombre: Couleurs = {
  fond: '#130E1D',
  surface: '#1E172C',
  surfaceAlt: '#2A2140',
  bordure: '#3A2F52',
  texte: '#F2EDFA',
  texteSecondaire: '#B8ADCB',
  primaire: '#A88BFF',
  surPrimaire: '#160F26',
  corail: '#FF8C7C',
  surCorail: '#2B0F0A',
  succes: '#4FD6A2',
  erreur: '#FF7B76',
  avertissement: '#FFB067',
};

/** Renvoie la palette qui correspond au thème du système (clair / sombre). */
export function useCouleurs(): Couleurs {
  return useColorScheme() === 'dark' ? sombre : clair;
}

/** Taille minimale d'une zone tactile (recommandation accessibilité). */
export const TACTILE_MIN = 48;

export const espace = { xs: 4, s: 8, m: 16, l: 24, xl: 32 };
export const rayon = { s: 10, m: 16, pilule: 999 };
