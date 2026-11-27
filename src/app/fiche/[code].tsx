import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { espace, useCouleurs } from '../../theme';

/** Écran Fiche : reçoit le code de l'article en paramètre de route (/fiche/<code>). */
export default function FicheScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const c = useCouleurs();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ backgroundColor: c.fond }}
      contentContainerStyle={[styles.contenu, { paddingBottom: insets.bottom + espace.l }]}
    >
      <Text style={[styles.label, { color: c.texteSecondaire }]}>Code</Text>
      <Text style={[styles.code, { color: c.texte }]}>{code}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenu: { padding: espace.m },
  label: { fontSize: 14, fontWeight: '600', textTransform: 'uppercase' },
  code: { fontSize: 22, fontWeight: '700' },
});
