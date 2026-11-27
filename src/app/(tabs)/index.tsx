import { StyleSheet, Text, View } from 'react-native';
import { espace, useCouleurs } from '../../theme';

/** Écran Liste (contenu complet en Partie 5). */
export default function ListeScreen() {
  const c = useCouleurs();
  return (
    <View style={[styles.conteneur, { backgroundColor: c.fond }]}>
      <Text style={[styles.titre, { color: c.texte }]}>Aucun article</Text>
      <Text style={[styles.texte, { color: c.texteSecondaire }]}>
        Scannez un code-barres pour créer votre premier article.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espace.l },
  titre: { fontSize: 22, fontWeight: '700', marginBottom: espace.s },
  texte: { fontSize: 16, textAlign: 'center' },
});
