import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import BanniereReseau from '../../components/BanniereReseau';
import Bouton from '../../components/Bouton';
import LigneArticle from '../../components/LigneArticle';
import { vibrerRefus, vibrerSucces } from '../../retour';
import { useInventaire } from '../../state/InventaireContext';
import { espace, rayon, TACTILE_MIN, useCouleurs } from '../../theme';
import { Sens } from '../../types';

/** Met en minuscules et enlève les accents : « Câble » et « cable » sont équivalents. */
function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** Écran Liste : tous les articles, avec un filtre en direct par désignation ou code. */
export default function ListeScreen() {
  const c = useCouleurs();
  const { articles, enregistrerMouvement, synchroniser, synchronisation, enLigne } = useInventaire();
  const [recherche, setRecherche] = useState('');
  const [message, setMessage] = useState<{ texte: string; ok: boolean }>();

  // Filtre recalculé seulement quand la liste ou la recherche change.
  const filtres = useMemo(() => {
    const r = normaliser(recherche);
    if (!r) return articles;
    return articles.filter((a) => normaliser(a.designation).includes(r) || normaliser(a.code).includes(r));
  }, [articles, recherche]);

  const ouvrir = useCallback((code: string) => {
    router.push({ pathname: '/fiche/[code]', params: { code } });
  }, []);

  const mouvementRapide = useCallback(
    async (code: string, sens: Sens) => {
      const resultat = await enregistrerMouvement(code, sens, 1);
      if (resultat.ok) vibrerSucces();
      else vibrerRefus();
      setMessage({ texte: resultat.message, ok: resultat.ok });
    },
    [enregistrerMouvement],
  );

  return (
    <View style={[styles.conteneur, { backgroundColor: c.fond }]}>
      <BanniereReseau />
      <View style={[styles.recherche, { backgroundColor: c.surface, borderColor: c.bordure }]}>
        <Ionicons name="search" size={20} color={c.texteSecondaire} />
        <TextInput
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Rechercher par désignation ou code"
          placeholderTextColor={c.texteSecondaire}
          accessibilityLabel="Rechercher un article"
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={[styles.champ, { color: c.texte }]}
        />
      </View>

      {message && (
        <Text
          style={[styles.message, { color: message.ok ? c.succes : c.erreur }]}
          accessibilityLiveRegion="polite"
          numberOfLines={2}
        >
          {message.texte}
        </Text>
      )}

      <FlatList
        data={filtres}
        keyExtractor={(a) => a.code}
        renderItem={({ item }) => <LigneArticle article={item} onOuvrir={ouvrir} onMouvement={mouvementRapide} />}
        ItemSeparatorComponent={() => <View style={{ height: espace.s }} />}
        contentContainerStyle={[styles.liste, filtres.length === 0 && styles.listeVide]}
        keyboardShouldPersistTaps="handled"
        // Tirer la liste vers le bas : synchronisation avec le serveur
        refreshing={synchronisation}
        onRefresh={enLigne ? synchroniser : undefined}
        ListEmptyComponent={
          articles.length === 0 ? (
            <EtatVide
              icone="cube-outline"
              titre="Aucun article"
              texte="Votre inventaire est vide. Scannez un code-barres pour créer votre premier article."
              action={<Bouton titre="Scanner un article" icone="barcode-outline" onPress={() => router.navigate('/scan')} />}
            />
          ) : (
            <EtatVide
              icone="search-outline"
              titre="Aucun résultat"
              texte={`Aucun article ne correspond à « ${recherche.trim()} ».`}
              action={<Bouton titre="Effacer la recherche" variante="contour" onPress={() => setRecherche('')} />}
            />
          )
        }
      />
    </View>
  );
}

function EtatVide(props: {
  icone: keyof typeof Ionicons.glyphMap;
  titre: string;
  texte: string;
  action?: ReactNode;
}) {
  const c = useCouleurs();
  return (
    <View style={styles.vide}>
      <View style={[styles.icone, { backgroundColor: c.surfaceAlt }]}>
        <Ionicons name={props.icone} size={40} color={c.primaire} />
      </View>
      <Text style={[styles.titreVide, { color: c.texte }]}>{props.titre}</Text>
      <Text style={[styles.texteVide, { color: c.texteSecondaire }]}>{props.texte}</Text>
      {props.action}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1 },
  recherche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.s,
    margin: espace.m,
    marginBottom: espace.s,
    paddingHorizontal: espace.m,
    borderWidth: 1.5,
    borderRadius: rayon.pilule,
  },
  champ: { flex: 1, minHeight: TACTILE_MIN, fontSize: 16 },
  message: { marginHorizontal: espace.m, fontSize: 15, fontWeight: '600' },
  liste: { padding: espace.m, paddingTop: espace.s },
  listeVide: { flexGrow: 1, justifyContent: 'center' },
  vide: { alignItems: 'center', gap: espace.m, paddingHorizontal: espace.l },
  icone: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  titreVide: { fontSize: 22, fontWeight: '700' },
  texteVide: { fontSize: 16, lineHeight: 22, textAlign: 'center' },
});
