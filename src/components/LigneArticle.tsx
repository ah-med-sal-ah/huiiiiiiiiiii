import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { espace, rayon, TACTILE_MIN, useCouleurs } from '../theme';
import { Article, Sens } from '../types';

type Props = {
  article: Article;
  onOuvrir: (code: string) => void;
  onMouvement: (code: string, sens: Sens) => void;
};

/** Une ligne de la liste : désignation + code à gauche, pastille de stock −/+ à droite. */
function LigneArticle({ article, onOuvrir, onMouvement }: Props) {
  const c = useCouleurs();
  return (
    <Pressable
      onPress={() => onOuvrir(article.code)}
      accessibilityRole="button"
      accessibilityLabel={`${article.designation}, code ${article.code}, quantité ${article.quantite}`}
      accessibilityHint="Ouvre la fiche de l'article"
      style={({ pressed }) => [
        styles.ligne,
        { backgroundColor: c.surface, borderColor: c.bordure },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.textes}>
        <Text style={[styles.designation, { color: c.texte }]} numberOfLines={1}>
          {article.designation}
        </Text>
        <View style={styles.ligneCode}>
          {article.aSynchroniser && (
            <Ionicons name="cloud-offline-outline" size={14} color={c.avertissement} accessibilityLabel="Pas encore envoyé au serveur" />
          )}
          <Text style={[styles.code, { color: c.texteSecondaire }]} numberOfLines={1}>
            {article.code}
          </Text>
        </View>
      </View>

      <View style={[styles.pastille, { backgroundColor: c.surfaceAlt }]}>
        <Pressable
          onPress={() => onMouvement(article.code, 'sortie')}
          accessibilityRole="button"
          accessibilityLabel={`Retirer 1 ${article.designation}`}
          hitSlop={4}
          style={({ pressed }) => [styles.rond, { backgroundColor: c.corail }, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="remove" size={22} color={c.surCorail} />
        </Pressable>
        <Text style={[styles.quantite, { color: article.quantite === 0 ? c.erreur : c.texte }]}>
          {article.quantite}
        </Text>
        <Pressable
          onPress={() => onMouvement(article.code, 'entree')}
          accessibilityRole="button"
          accessibilityLabel={`Ajouter 1 ${article.designation}`}
          hitSlop={4}
          style={({ pressed }) => [styles.rond, { backgroundColor: c.primaire }, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="add" size={22} color={c.surPrimaire} />
        </Pressable>
      </View>
    </Pressable>
  );
}

export default memo(LigneArticle);

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.m,
    minHeight: 72,
    paddingVertical: espace.s,
    paddingLeft: espace.m,
    paddingRight: espace.s,
    borderWidth: 1,
    borderRadius: rayon.m,
  },
  textes: { flex: 1, gap: 2 },
  designation: { fontSize: 17, fontWeight: '700' },
  ligneCode: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  code: { flexShrink: 1, fontSize: 14, fontVariant: ['tabular-nums'] },
  pastille: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: rayon.pilule,
    padding: 2,
  },
  rond: {
    width: TACTILE_MIN,
    height: TACTILE_MIN,
    borderRadius: TACTILE_MIN / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantite: {
    minWidth: 44,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
