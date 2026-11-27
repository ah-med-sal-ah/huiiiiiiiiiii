import AsyncStorage from '@react-native-async-storage/async-storage';
import { Article, MouvementEnAttente } from './types';

const CLE = 'inventaire:donnees';

/** Version du format stocké. À augmenter si la forme des données change. */
export const VERSION_STOCKAGE = 1;

export type DonneesLocales = {
  version: number;
  articles: Article[];
  file: MouvementEnAttente[]; // mouvements en attente d'envoi à l'API
};

const VIDE: DonneesLocales = { version: VERSION_STOCKAGE, articles: [], file: [] };

/** Lit les données enregistrées sur le téléphone. */
export async function chargerDonnees(): Promise<DonneesLocales> {
  try {
    const texte = await AsyncStorage.getItem(CLE);
    if (!texte) return VIDE;
    const donnees = JSON.parse(texte) as Partial<DonneesLocales>;
    return migrer(donnees);
  } catch {
    // JSON illisible : on repart d'un inventaire vide plutôt que de bloquer l'application.
    return VIDE;
  }
}

/** Enregistre articles + file d'attente avec le numéro de version. */
export async function sauvegarderDonnees(articles: Article[], file: MouvementEnAttente[]): Promise<void> {
  const donnees: DonneesLocales = { version: VERSION_STOCKAGE, articles, file };
  await AsyncStorage.setItem(CLE, JSON.stringify(donnees));
}

/** Adapte d'anciennes versions du format à la version actuelle. */
function migrer(donnees: Partial<DonneesLocales>): DonneesLocales {
  if (donnees.version === VERSION_STOCKAGE) {
    return {
      version: VERSION_STOCKAGE,
      articles: Array.isArray(donnees.articles) ? donnees.articles : [],
      file: Array.isArray(donnees.file) ? donnees.file : [],
    };
  }
  // Version inconnue (plus récente ou corrompue) : on ne prend pas le risque de mal la lire.
  return VIDE;
}
