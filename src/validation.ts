/** Convertit un texte en entier positif ou nul. Renvoie null si le texte n'est pas valide. */
export function lireEntier(texte: string): number | null {
  const t = texte.trim();
  if (!/^\d+$/.test(t)) return null;
  return Number(t);
}
