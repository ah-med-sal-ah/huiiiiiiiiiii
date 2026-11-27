import { API_URL, DELAI_API_MS } from './config';
import { Article, Sens } from './types';

/** Le serveur n'a pas pu être joint (pas de réseau, mauvaise IP, délai dépassé...). */
export class ErreurReseau extends Error {}

/** Le serveur a répondu mais refuse l'opération (ex. stock insuffisant). */
export class ErreurServeur extends Error {
  constructor(message: string, public statut: number) {
    super(message);
  }
}

/** Appel HTTP générique avec délai maximum et JSON. */
async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), DELAI_API_MS);
  let reponse: Response;
  try {
    reponse = await fetch(`${API_URL}${chemin}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controleur.signal,
    });
  } catch {
    throw new ErreurReseau('Serveur injoignable');
  } finally {
    clearTimeout(minuterie);
  }
  if (!reponse.ok) throw new ErreurServeur(`Erreur serveur (${reponse.status})`, reponse.status);
  return (await reponse.json()) as T;
}

/** Forme d'un article côté json-server : il ajoute un champ id (ici égal au code). */
type ArticleServeur = Article & { id: string };

function versArticle(a: ArticleServeur): Article {
  return { code: a.code, designation: a.designation, quantite: a.quantite };
}

const cheminArticle = (code: string) => `/articles/${encodeURIComponent(code)}`;

export async function apiLireArticles(): Promise<Article[]> {
  const liste = await requete<ArticleServeur[]>('/articles');
  return liste.map(versArticle);
}

/** Renvoie l'article du serveur, ou null s'il n'existe pas (404). */
export async function apiLireArticle(code: string): Promise<Article | null> {
  try {
    return versArticle(await requete<ArticleServeur>(cheminArticle(code)));
  } catch (e) {
    if (e instanceof ErreurServeur && e.statut === 404) return null;
    throw e;
  }
}

export async function apiCreerArticle(article: Article): Promise<Article> {
  const cree = await requete<ArticleServeur>('/articles', {
    method: 'POST',
    body: JSON.stringify({ id: article.code, ...article }),
  });
  return versArticle(cree);
}

/**
 * Enregistre un mouvement sur le serveur :
 * 1. lit le stock actuel du serveur, 2. refuse si la sortie le rend négatif,
 * 3. ajoute le mouvement dans /mouvements, 4. met à jour la quantité de l'article.
 * Renvoie l'article tel que le serveur l'a enregistré.
 */
export async function apiEnvoyerMouvement(m: { code: string; sens: Sens; quantite: number; date: string }): Promise<Article> {
  const article = await apiLireArticle(m.code);
  if (!article) throw new ErreurServeur("L'article n'existe pas sur le serveur.", 404);

  const nouvelle = m.sens === 'entree' ? article.quantite + m.quantite : article.quantite - m.quantite;
  if (nouvelle < 0) {
    throw new ErreurServeur(`Sortie refusée par le serveur : il ne reste que ${article.quantite} en stock.`, 409);
  }

  await requete('/mouvements', { method: 'POST', body: JSON.stringify(m) });
  const maj = await requete<ArticleServeur>(cheminArticle(m.code), {
    method: 'PATCH',
    body: JSON.stringify({ quantite: nouvelle }),
  });
  return versArticle(maj);
}
