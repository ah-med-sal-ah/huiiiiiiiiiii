import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BanniereReseau from '../../components/BanniereReseau';
import Bouton from '../../components/Bouton';
import Champ from '../../components/Champ';
import { vibrerRefus, vibrerSucces } from '../../retour';
import { useInventaire } from '../../state/InventaireContext';
import { espace, rayon, useCouleurs } from '../../theme';
import { Article, Sens } from '../../types';
import { lireEntier } from '../../validation';

/** Écran Fiche : reçoit le code en paramètre. Code inconnu → création, code connu → mouvements. */
export default function FicheScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { articles } = useInventaire();
  const c = useCouleurs();
  const insets = useSafeAreaInsets();
  const article = articles.find((a) => a.code === code);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.fond }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BanniereReseau />
      <ScrollView
        style={{ backgroundColor: c.fond }}
        contentContainerStyle={[styles.contenu, { paddingBottom: insets.bottom + espace.l }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* key : on repart d'un état vierge si le code change */}
        {article ? <FicheConnue key={code} article={article} /> : <FormulaireCreation key={code} code={code} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Code inconnu : formulaire de création d'un article. */
function FormulaireCreation({ code }: { code: string }) {
  const c = useCouleurs();
  const { creerArticle } = useInventaire();
  const [designation, setDesignation] = useState('');
  const [quantite, setQuantite] = useState('0');
  const [erreurs, setErreurs] = useState<{ designation?: string; quantite?: string; general?: string }>({});
  const [envoi, setEnvoi] = useState(false);

  async function valider() {
    const nouvellesErreurs: typeof erreurs = {};
    if (!designation.trim()) nouvellesErreurs.designation = 'La désignation est obligatoire.';
    const q = lireEntier(quantite);
    if (q === null) nouvellesErreurs.quantite = 'Entrez un nombre entier supérieur ou égal à 0.';
    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0 || q === null) {
      vibrerRefus();
      return;
    }

    setEnvoi(true);
    const resultat = await creerArticle(code, designation, q);
    setEnvoi(false);
    if (resultat.ok) vibrerSucces();
    else {
      vibrerRefus();
      setErreurs({ general: resultat.message });
    }
  }

  return (
    <View style={styles.pile}>
      <View style={[styles.bandeau, { backgroundColor: c.surfaceAlt }]}>
        <Text style={[styles.petitTitre, { color: c.primaire }]}>Nouvel article</Text>
        <Text style={[styles.texte, { color: c.texte }]}>
          Ce code n'est pas encore dans l'inventaire. Complétez la fiche pour le créer.
        </Text>
      </View>

      <Info label="Code" valeur={code} />

      <Champ
        label="Désignation *"
        value={designation}
        onChangeText={setDesignation}
        placeholder="Ex. Câble USB-C 1 m"
        erreur={erreurs.designation}
        returnKeyType="next"
      />
      <Champ
        label="Quantité initiale"
        value={quantite}
        onChangeText={setQuantite}
        keyboardType="number-pad"
        erreur={erreurs.quantite}
      />
      {erreurs.general && <Text style={[styles.message, { color: c.erreur }]}>{erreurs.general}</Text>}

      <Bouton titre="Créer l'article" icone="checkmark-circle-outline" onPress={valider} desactive={envoi} />
    </View>
  );
}

/** Code connu : affichage de l'article et boutons Entrée / Sortie. */
function FicheConnue({ article }: { article: Article }) {
  const c = useCouleurs();
  const { enregistrerMouvement } = useInventaire();
  const [quantite, setQuantite] = useState('1');
  const [erreurQuantite, setErreurQuantite] = useState<string>();
  const [message, setMessage] = useState<{ texte: string; ok: boolean }>();
  const [envoi, setEnvoi] = useState(false); // évite les doubles appuis pendant l'appel API

  async function mouvement(sens: Sens) {
    const q = lireEntier(quantite);
    if (q === null || q === 0) {
      vibrerRefus();
      setErreurQuantite('Entrez un nombre entier supérieur à 0.');
      return;
    }
    setErreurQuantite(undefined);
    setEnvoi(true);
    const resultat = await enregistrerMouvement(article.code, sens, q);
    setEnvoi(false);
    if (resultat.ok) vibrerSucces();
    else vibrerRefus(); // ex. sortie qui rendrait le stock négatif
    setMessage({ texte: resultat.message, ok: resultat.ok });
  }

  return (
    <View style={styles.pile}>
      <View style={[styles.carte, { backgroundColor: c.surface, borderColor: c.bordure }]}>
        <Text style={[styles.designation, { color: c.texte }]}>{article.designation}</Text>
        <Info label="Code" valeur={article.code} />
        <View style={styles.ligneStock}>
          <Text style={[styles.petitTitre, { color: c.texteSecondaire }]}>Quantité en stock</Text>
          <View style={[styles.pastille, { backgroundColor: c.surfaceAlt }]}>
            <Text
              style={[styles.stock, { color: article.quantite === 0 ? c.erreur : c.primaire }]}
              accessibilityLabel={`Quantité en stock : ${article.quantite}`}
            >
              {article.quantite}
            </Text>
          </View>
        </View>
      </View>

      <Champ
        label="Quantité du mouvement"
        value={quantite}
        onChangeText={setQuantite}
        keyboardType="number-pad"
        erreur={erreurQuantite}
      />

      <View style={styles.boutons}>
        <View style={styles.flex}>
          <Bouton titre="Entrée" icone="add-circle-outline" onPress={() => mouvement('entree')} desactive={envoi} />
        </View>
        <View style={styles.flex}>
          <Bouton
            titre="Sortie"
            icone="remove-circle-outline"
            variante="corail"
            onPress={() => mouvement('sortie')}
            desactive={envoi}
          />
        </View>
      </View>

      {message && (
        <Text
          style={[styles.message, { color: message.ok ? c.succes : c.erreur }]}
          accessibilityLiveRegion="polite"
        >
          {message.texte}
        </Text>
      )}
    </View>
  );
}

function Info({ label, valeur }: { label: string; valeur: string }) {
  const c = useCouleurs();
  return (
    <View>
      <Text style={[styles.petitTitre, { color: c.texteSecondaire }]}>{label}</Text>
      <Text style={[styles.valeur, { color: c.texte }]} selectable>
        {valeur}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenu: { padding: espace.m },
  pile: { gap: espace.m },
  bandeau: { borderRadius: rayon.m, padding: espace.m, gap: espace.xs },
  carte: { borderWidth: 1, borderRadius: rayon.m, padding: espace.m, gap: espace.m },
  designation: { fontSize: 24, fontWeight: '800' },
  petitTitre: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  valeur: { fontSize: 18, fontWeight: '600' },
  texte: { fontSize: 16, lineHeight: 22 },
  ligneStock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pastille: { minWidth: 72, minHeight: 48, borderRadius: rayon.pilule, paddingHorizontal: espace.m, alignItems: 'center', justifyContent: 'center' },
  stock: { fontSize: 26, fontWeight: '800' },
  boutons: { flexDirection: 'row', gap: espace.s },
  flex: { flex: 1 },
  message: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
