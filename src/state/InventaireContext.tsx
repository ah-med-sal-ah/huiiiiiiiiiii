import { createContext, ReactNode, useContext, useRef, useState } from 'react';
import { Article, Resultat, Sens } from '../types';

type InventaireValeur = {
  articles: Article[];
  creerArticle: (code: string, designation: string, quantite: number) => Promise<Resultat>;
  enregistrerMouvement: (code: string, sens: Sens, quantite: number) => Promise<Resultat>;
};

const InventaireContext = createContext<InventaireValeur | null>(null);

/** Fournit la liste des articles et les actions à tous les écrans. */
export function InventaireProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<Article[]>([]);
  // Copie toujours à jour de la liste (utile dans les fonctions asynchrones).
  const articlesRef = useRef<Article[]>([]);

  function remplacerArticles(liste: Article[]) {
    articlesRef.current = liste;
    setArticles(liste);
  }

  async function creerArticle(code: string, designation: string, quantite: number): Promise<Resultat> {
    if (articlesRef.current.some((a) => a.code === code)) {
      return { ok: false, message: 'Un article avec ce code existe déjà.' };
    }
    const article: Article = { code, designation: designation.trim(), quantite };
    remplacerArticles([article, ...articlesRef.current]);
    return { ok: true, article, message: 'Article créé.' };
  }

  async function enregistrerMouvement(code: string, sens: Sens, quantite: number): Promise<Resultat> {
    const article = articlesRef.current.find((a) => a.code === code);
    if (!article) return { ok: false, message: 'Article introuvable.' };

    const nouvelle = sens === 'entree' ? article.quantite + quantite : article.quantite - quantite;
    if (nouvelle < 0) {
      return {
        ok: false,
        message: `Sortie refusée : il ne reste que ${article.quantite} en stock.`,
      };
    }
    const maj: Article = { ...article, quantite: nouvelle };
    remplacerArticles(articlesRef.current.map((a) => (a.code === code ? maj : a)));
    return {
      ok: true,
      article: maj,
      message: sens === 'entree' ? `Entrée de ${quantite} enregistrée.` : `Sortie de ${quantite} enregistrée.`,
    };
  }

  return (
    <InventaireContext.Provider value={{ articles, creerArticle, enregistrerMouvement }}>
      {children}
    </InventaireContext.Provider>
  );
}

/** Hook pour utiliser l'inventaire dans un écran. */
export function useInventaire(): InventaireValeur {
  const valeur = useContext(InventaireContext);
  if (!valeur) throw new Error('useInventaire doit être utilisé dans <InventaireProvider>');
  return valeur;
}
