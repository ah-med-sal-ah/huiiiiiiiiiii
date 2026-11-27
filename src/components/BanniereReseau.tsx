import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useInventaire } from '../state/InventaireContext';
import { espace, TACTILE_MIN, useCouleurs } from '../theme';

/**
 * Bandeau d'état du réseau, affiché en haut des écrans :
 *  - « Hors ligne » quand NetInfo ne détecte plus de connexion ;
 *  - nombre de mouvements en attente quand on est en ligne mais pas encore synchronisé.
 */
export default function BanniereReseau() {
  const c = useCouleurs();
  const { enLigne, file, synchronisation, synchroniser } = useInventaire();
  const enAttente = file.length;
  const pluriel = enAttente > 1 ? 's' : '';

  if (!enLigne) {
    return (
      <View style={[styles.bandeau, { backgroundColor: c.corail }]} accessibilityRole="alert">
        <Ionicons name="cloud-offline-outline" size={22} color={c.surCorail} />
        <Text style={[styles.texte, { color: c.surCorail }]}>
          Hors ligne{enAttente > 0 ? ` — ${enAttente} mouvement${pluriel} en attente` : ''}
        </Text>
      </View>
    );
  }

  if (enAttente === 0) return null;

  return (
    <View style={[styles.bandeau, { backgroundColor: c.surfaceAlt }]}>
      {synchronisation ? (
        <ActivityIndicator color={c.primaire} />
      ) : (
        <Ionicons name="cloud-upload-outline" size={22} color={c.primaire} />
      )}
      <Text style={[styles.texte, { color: c.texte }]}>
        {synchronisation ? 'Synchronisation…' : `${enAttente} mouvement${pluriel} en attente d'envoi`}
      </Text>
      {!synchronisation && (
        <Pressable
          onPress={synchroniser}
          accessibilityRole="button"
          accessibilityLabel="Réessayer l'envoi"
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}
        >
          <Text style={[styles.lien, { color: c.primaire }]}>Réessayer</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.s,
    minHeight: TACTILE_MIN,
    paddingHorizontal: espace.m,
  },
  texte: { flex: 1, fontSize: 15, fontWeight: '700' },
  action: { minHeight: TACTILE_MIN, justifyContent: 'center', paddingHorizontal: espace.s },
  lien: { fontSize: 15, fontWeight: '800', textDecorationLine: 'underline' },
});
