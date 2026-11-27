/** Un article de l'inventaire, identifié par son code-barres / QR code. */
export type Article = {
  code: string;
  designation: string;
  quantite: number;
};

/** Sens d'un mouvement de stock. */
export type Sens = 'entree' | 'sortie';

/** Résultat d'une opération : succès avec l'article à jour, ou refus avec un message. */
export type Resultat = { ok: true; article: Article; message: string } | { ok: false; message: string };
