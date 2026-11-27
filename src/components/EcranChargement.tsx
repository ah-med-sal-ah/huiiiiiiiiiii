import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useInventaire } from '../state/InventaireContext';
import { espace, useCouleurs } from '../theme';

/** Voile affiché au démarrage tant que les données locales ne sont pas chargées. */
export default function EcranChargement() {
  const { chargement } = useInventaire();
  const c = useCouleurs();
  if (!chargement) return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.centre, { backgroundColor: c.fond }]} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={c.primaire} />
      <Text style={[styles.texte, { color: c.texte }]}>Chargement de l'inventaire…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { alignItems: 'center', justifyContent: 'center', gap: espace.m },
  texte: { fontSize: 17, fontWeight: '600' },
});
