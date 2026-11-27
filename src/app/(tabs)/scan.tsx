import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Bouton from '../../components/Bouton';
import { espace, rayon, TACTILE_MIN, useCouleurs } from '../../theme';

/** Écran Scan (la caméra arrive en Partie 3). Saisie manuelle du code pour l'instant. */
export default function ScanScreen() {
  const c = useCouleurs();
  const [code, setCode] = useState('');

  function ouvrirFiche() {
    const valeur = code.trim();
    if (!valeur) return;
    router.push({ pathname: '/fiche/[code]', params: { code: valeur } });
    setCode('');
  }

  return (
    <View style={[styles.conteneur, { backgroundColor: c.fond }]}>
      <Text style={[styles.label, { color: c.texte }]}>Code de l'article</Text>
      <TextInput
        value={code}
        onChangeText={setCode}
        placeholder="Ex. 6191234567890"
        placeholderTextColor={c.texteSecondaire}
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={ouvrirFiche}
        accessibilityLabel="Code de l'article"
        style={[styles.champ, { color: c.texte, backgroundColor: c.surface, borderColor: c.bordure }]}
      />
      <Bouton titre="Ouvrir la fiche" icone="arrow-forward" onPress={ouvrirFiche} desactive={!code.trim()} />
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, padding: espace.m, gap: espace.s },
  label: { fontSize: 16, fontWeight: '600' },
  champ: {
    minHeight: TACTILE_MIN,
    borderWidth: 1.5,
    borderRadius: rayon.s,
    paddingHorizontal: espace.m,
    fontSize: 17,
  },
});
