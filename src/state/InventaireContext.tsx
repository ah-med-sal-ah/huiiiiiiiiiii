import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { chargerDonnees, sauvegarderDonnees } from '../storage';
import { Article, MouvementEnAttente, Resultat, Sens } from '../types';

type InventaireValeur = {
  articles: Article[];
  file: MouvementEnAttente[];
  chargement: boolean;
  creerArticle: (code: string, designation: string, quantite: number) => Promise<Resultat>;
  enregistrerMouvement: (code: string, sens: Sens, quantite: number) => Promise<Resultat>;
};

const InventaireContext = createContext<InventaireValeur | null>(null);

/** Fournit la liste des articles et les actions à tous les écrans. */
export function InventaireProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [file, setFile] = useState<MouvementEnAttente[]>([]);
  const [chargement, setChargement] = useState(true);

  // Copies toujours à jour (utiles dans les fonctions asynchrones).
  const articlesRef = useRef<Article[]>([]);
  const fileRef = useRef<MouvementEnAttente[]>([]);

  /** Met à jour l'état ET l'enregistre sur le téléphone. */
  const appliquer = useCallback((nouveauxArticles: Article[], nouvelleFile: MouvementEnAttente[]) => {
    articlesRef.current = nouveauxArticles;
    fileRef.current = nouvelleFile;
    setArticles(nouveauxArticles);
    setFile(nouvelleFile);
    sauvegarderDonnees(nouveauxArticles, nouvelleFile).catch(() => {});
  }, []);

  // Au démarrage : on charge d'abord les données locales.
  useEffect(() => {
    let actif = true;
    chargerDonnees().then((donnees) => {
      if (!actif) return;
      articlesRef.current = donnees.articles;
      fileRef.current = donnees.file;
      setArticles(donnees.articles);
      setFile(donnees.file);
      setChargement(false);
    });
    return () => {
      actif = false;
    };
  }, []);

  const creerArticle = useCallback(
    async (code: string, designation: string, quantite: number): Promise<Resultat> => {
      if (articlesRef.current.some((a) => a.code === code)) {
        return { ok: false, message: 'Un article avec ce code existe déjà.' };
      }
      const article: Article = { code, designation: designation.trim(), quantite };
      appliquer([article, ...articlesRef.current], fileRef.current);
      return { ok: true, article, message: 'Article créé.' };
    },
    [appliquer],
  );

  const enregistrerMouvement = useCallback(
    async (code: string, sens: Sens, quantite: number): Promise<Resultat> => {
      const article = articlesRef.current.find((a) => a.code === code);
      if (!article) return { ok: false, message: 'Article introuvable.' };

      const nouvelle = sens === 'entree' ? article.quantite + quantite : article.quantite - quantite;
      if (nouvelle < 0) {
        return { ok: false, message: `Sortie refusée : il ne reste que ${article.quantite} en stock.` };
      }
      const maj: Article = { ...article, quantite: nouvelle };
      appliquer(
        articlesRef.current.map((a) => (a.code === code ? maj : a)),
        fileRef.current,
      );
      return {
        ok: true,
        article: maj,
        message: sens === 'entree' ? `Entrée de ${quantite} enregistrée.` : `Sortie de ${quantite} enregistrée.`,
      };
    },
    [appliquer],
  );

  const valeur = useMemo(
    () => ({ articles, file, chargement, creerArticle, enregistrerMouvement }),
    [articles, file, chargement, creerArticle, enregistrerMouvement],
  );

  return <InventaireContext.Provider value={valeur}>{children}</InventaireContext.Provider>;
}

/** Hook pour utiliser l'inventaire dans un écran. */
export function useInventaire(): InventaireValeur {
  const valeur = useContext(InventaireContext);
  if (!valeur) throw new Error('useInventaire doit être utilisé dans <InventaireProvider>');
  return valeur;
}
