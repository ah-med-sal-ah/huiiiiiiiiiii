import NetInfo from '@react-native-community/netinfo';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiCreerArticle, apiEnvoyerMouvement, apiLireArticle, apiLireArticles, ErreurReseau, ErreurServeur } from '../api';
import { chargerDonnees, sauvegarderDonnees } from '../storage';
import { Article, MouvementEnAttente, Resultat, Sens } from '../types';

type InventaireValeur = {
  articles: Article[];
  file: MouvementEnAttente[];
  chargement: boolean;
  enLigne: boolean;
  synchronisation: boolean;
  creerArticle: (code: string, designation: string, quantite: number) => Promise<Resultat>;
  enregistrerMouvement: (code: string, sens: Sens, quantite: number) => Promise<Resultat>;
  synchroniser: () => Promise<void>;
};

const InventaireContext = createContext<InventaireValeur | null>(null);

/** Effet total des mouvements en attente pour un code (+ entrées, − sorties). */
function effetFile(file: MouvementEnAttente[], code: string): number {
  return file
    .filter((m) => m.code === code)
    .reduce((total, m) => total + (m.sens === 'entree' ? m.quantite : -m.quantite), 0);
}

/**
 * Aligne les articles locaux sur ceux du serveur.
 * Quantité = quantité du serveur + mouvements encore en attente.
 * Les articles qui n'existent que sur le téléphone sont conservés.
 */
function fusionner(serveur: Article[], locaux: Article[], file: MouvementEnAttente[]): Article[] {
  const parCode = new Map(serveur.map((s) => [s.code, s]));
  const resultat = locaux.map((a) => {
    const s = parCode.get(a.code);
    return s ? { ...s, quantite: s.quantite + effetFile(file, s.code) } : a;
  });
  const codesLocaux = new Set(locaux.map((a) => a.code));
  for (const s of serveur) {
    if (!codesLocaux.has(s.code)) resultat.push({ ...s, quantite: s.quantite + effetFile(file, s.code) });
  }
  return resultat;
}

function nouvelId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Fournit les articles, l'état du réseau et les actions à tous les écrans. */
export function InventaireProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [file, setFile] = useState<MouvementEnAttente[]>([]);
  const [chargement, setChargement] = useState(true);
  const [enLigne, setEnLigne] = useState(true);
  const [synchronisation, setSynchronisation] = useState(false);

  // Copies toujours à jour (lues dans les fonctions asynchrones).
  const articlesRef = useRef<Article[]>([]);
  const fileRef = useRef<MouvementEnAttente[]>([]);
  const enLigneRef = useRef(true);
  const syncEnCours = useRef(false);

  /** Met à jour l'état ET l'enregistre sur le téléphone (AsyncStorage). */
  const appliquer = useCallback((nouveauxArticles: Article[], nouvelleFile: MouvementEnAttente[]) => {
    articlesRef.current = nouveauxArticles;
    fileRef.current = nouvelleFile;
    setArticles(nouveauxArticles);
    setFile(nouvelleFile);
    sauvegarderDonnees(nouveauxArticles, nouvelleFile).catch(() => {});
  }, []);

  const remplacerArticle = useCallback(
    (article: Article, nouvelleFile = fileRef.current) => {
      appliquer(
        articlesRef.current.map((a) => (a.code === article.code ? article : a)),
        nouvelleFile,
      );
    },
    [appliquer],
  );

  // 1) Au démarrage : on charge d'abord les données locales.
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

  // 2) On écoute l'état du réseau avec NetInfo.
  useEffect(() => {
    const desabonner = NetInfo.addEventListener((etat) => {
      // isConnected suffit : l'API est sur le réseau local, pas besoin d'Internet.
      const connecte = etat.isConnected === true;
      enLigneRef.current = connecte;
      setEnLigne(connecte);
    });
    return desabonner;
  }, []);

  /** Envoie au serveur ce qui a été fait hors ligne, puis aligne les données locales. */
  const synchroniser = useCallback(async (): Promise<void> => {
    if (syncEnCours.current || !enLigneRef.current) return;
    syncEnCours.current = true;
    setSynchronisation(true);
    const idsVus = new Set(fileRef.current.map((m) => m.id));

    try {
      // a) Articles créés hors ligne
      for (const a of articlesRef.current.filter((x) => x.aSynchroniser)) {
        // quantité de départ = quantité locale sans les mouvements encore en attente
        const depart = a.quantite - effetFile(fileRef.current, a.code);
        let present = false;
        try {
          await apiCreerArticle({ code: a.code, designation: a.designation, quantite: depart });
          present = true;
        } catch (e) {
          if (e instanceof ErreurReseau) throw e;
          present = (await apiLireArticle(a.code)) !== null; // il existait peut-être déjà
        }
        const actuel = articlesRef.current.find((x) => x.code === a.code);
        if (present && actuel) remplacerArticle({ ...actuel, aSynchroniser: undefined });
      }

      // b) Mouvements en attente, dans l'ordre : on retire chaque succès, on garde les échecs
      const reussis = new Set<string>();
      for (const m of [...fileRef.current]) {
        const article = articlesRef.current.find((a) => a.code === m.code);
        if (!article || article.aSynchroniser) continue;
        try {
          await apiEnvoyerMouvement({ code: m.code, sens: m.sens, quantite: m.quantite, date: m.date });
          reussis.add(m.id);
        } catch (e) {
          if (e instanceof ErreurReseau) break; // serveur injoignable : inutile de continuer
          const actuel = articlesRef.current.find((a) => a.code === m.code);
          if (e instanceof ErreurServeur && e.statut === 404 && actuel) {
            remplacerArticle({ ...actuel, aSynchroniser: true }); // sera recréé à la prochaine synchro
          }
          // autre refus du serveur : le mouvement reste dans la file
        }
      }

      // c) On relit le serveur et on aligne les données locales
      let serveur: Article[] | null = null;
      try {
        serveur = await apiLireArticles();
      } catch {
        serveur = null;
      }
      const fileRestante = fileRef.current.filter((m) => !reussis.has(m.id));
      appliquer(serveur ? fusionner(serveur, articlesRef.current, fileRestante) : articlesRef.current, fileRestante);
    } catch {
      // Serveur injoignable : tout reste en file, on réessaiera au prochain retour du réseau.
    } finally {
      syncEnCours.current = false;
      setSynchronisation(false);
    }

    // Des mouvements ont été ajoutés pendant la synchro ? On relance une fois.
    if (enLigneRef.current && fileRef.current.some((m) => !idsVus.has(m.id))) {
      synchroniserRef.current();
    }
  }, [appliquer, remplacerArticle]);

  const synchroniserRef = useRef(synchroniser);
  synchroniserRef.current = synchroniser;

  // 3) Quand les données locales sont chargées et que le réseau est là (ou revient) : synchro.
  useEffect(() => {
    if (!chargement && enLigne) synchroniser();
  }, [chargement, enLigne, synchroniser]);

  const creerArticle = useCallback(
    async (code: string, designation: string, quantite: number): Promise<Resultat> => {
      if (articlesRef.current.some((a) => a.code === code)) {
        return { ok: false, message: 'Un article avec ce code existe déjà.' };
      }
      const article: Article = { code, designation: designation.trim(), quantite };

      if (enLigneRef.current) {
        try {
          const cree = await apiCreerArticle(article);
          // En ligne : on garde la version renvoyée par le serveur
          appliquer([cree, ...articlesRef.current.filter((a) => a.code !== code)], fileRef.current);
          return { ok: true, article: cree, message: 'Article créé et enregistré sur le serveur.' };
        } catch {
          // serveur injoignable ou refus : on enregistre sur le téléphone
        }
      }
      const local: Article = { ...article, aSynchroniser: true };
      appliquer([local, ...articlesRef.current.filter((a) => a.code !== code)], fileRef.current);
      return { ok: true, article: local, message: 'Article créé hors ligne : il sera envoyé au serveur plus tard.' };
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
      const libelle = sens === 'entree' ? `Entrée de ${quantite}` : `Sortie de ${quantite}`;
      const mouvement: MouvementEnAttente = { id: nouvelId(), code, sens, quantite, date: new Date().toISOString() };

      // En ligne, et rien en attente avant lui : envoi direct au serveur.
      const doitAttendre =
        !enLigneRef.current || syncEnCours.current || fileRef.current.length > 0 || article.aSynchroniser;
      let marquerASynchroniser = false;

      if (!doitAttendre) {
        try {
          const serveur = await apiEnvoyerMouvement({ code, sens, quantite, date: mouvement.date });
          remplacerArticle(serveur); // alignement sur la réponse du serveur
          return { ok: true, article: serveur, message: `${libelle} enregistrée sur le serveur.` };
        } catch (e) {
          if (e instanceof ErreurServeur && e.statut === 409) {
            // Le serveur refuse (son stock est différent) : on s'aligne sur lui.
            const s = await apiLireArticle(code).catch(() => null);
            if (s) remplacerArticle(s);
            return { ok: false, message: e.message };
          }
          if (e instanceof ErreurServeur && e.statut === 404) marquerASynchroniser = true;
          // Sinon (réseau) : on passe en mode hors ligne ci-dessous.
        }
      }

      // Hors ligne : mise à jour locale + mouvement ajouté à la file persistée.
      const actuel = articlesRef.current.find((a) => a.code === code) ?? article;
      const q = sens === 'entree' ? actuel.quantite + quantite : actuel.quantite - quantite;
      if (q < 0) return { ok: false, message: `Sortie refusée : il ne reste que ${actuel.quantite} en stock.` };
      const maj: Article = { ...actuel, quantite: q, ...(marquerASynchroniser && { aSynchroniser: true }) };
      remplacerArticle(maj, [...fileRef.current, mouvement]);
      return { ok: true, article: maj, message: `${libelle} enregistrée hors ligne : envoi au retour du réseau.` };
    },
    [remplacerArticle],
  );

  const valeur = useMemo(
    () => ({ articles, file, chargement, enLigne, synchronisation, creerArticle, enregistrerMouvement, synchroniser }),
    [articles, file, chargement, enLigne, synchronisation, creerArticle, enregistrerMouvement, synchroniser],
  );

  return <InventaireContext.Provider value={valeur}>{children}</InventaireContext.Provider>;
}

/** Hook pour utiliser l'inventaire dans un écran. */
export function useInventaire(): InventaireValeur {
  const valeur = useContext(InventaireContext);
  if (!valeur) throw new Error('useInventaire doit être utilisé dans <InventaireProvider>');
  return valeur;
}
