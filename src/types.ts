/** Un article de l'inventaire, identifié par son code-barres / QR code. */
export type Article = {
  code: string;
  designation: string;
  quantite: number;
  /** true si l'article a été créé hors ligne et n'est pas encore sur le serveur. */
  aSynchroniser?: boolean;
};

/** Sens d'un mouvement de stock. */
export type Sens = 'entree' | 'sortie';

/** Mouvement mis en file d'attente quand l'API n'est pas joignable. */
export type MouvementEnAttente = {
  id: string;
  code: string;
  sens: Sens;
  quantite: number;
  date: string; // date ISO, ex. "2026-11-27T10:30:00.000Z"
};

/** Résultat d'une opération : succès avec l'article à jour, ou refus avec un message. */
export type Resultat = { ok: true; article: Article; message: string } | { ok: false; message: string };
