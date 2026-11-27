import { Ionicons } from '@expo/vector-icons';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import BanniereReseau from '../../components/BanniereReseau';
import Bouton from '../../components/Bouton';
import { vibrerSucces } from '../../retour';
import { espace, rayon, TACTILE_MIN, useCouleurs } from '../../theme';

/** Écran Scan : lit les codes-barres et QR codes avec la caméra, puis ouvre la Fiche. */
export default function ScanScreen() {
  const c = useCouleurs();
  const [permission, demanderPermission, relirePermission] = useCameraPermissions();
  const estAffiche = useIsFocused();
  const [codeManuel, setCodeManuel] = useState('');

  // Verrou : la caméra envoie plusieurs détections par seconde.
  // On n'accepte que la première pour ouvrir une seule Fiche.
  const verrou = useRef(false);

  // Quand on revient sur l'onglet Scan, on déverrouille le scanner.
  useFocusEffect(
    useCallback(() => {
      verrou.current = false;
    }, []),
  );

  // Au retour des Réglages du téléphone, on relit l'état de la permission.
  useEffect(() => {
    const abonnement = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') relirePermission();
    });
    return () => abonnement.remove();
  }, [relirePermission]);

  function ouvrirFiche(code: string) {
    const valeur = code.trim();
    if (!valeur || verrou.current) return;
    verrou.current = true;
    router.push({ pathname: '/fiche/[code]', params: { code: valeur } });
  }

  function surScan(resultat: BarcodeScanningResult) {
    if (verrou.current || !resultat.data.trim()) return;
    vibrerSucces(); // retour haptique : code bien lu
    ouvrirFiche(resultat.data);
  }

  function validerSaisie() {
    ouvrirFiche(codeManuel);
    setCodeManuel('');
  }

  // 1) État de la permission pas encore connu
  if (!permission) {
    return (
      <View style={[styles.centre, { backgroundColor: c.fond }]}>
        <ActivityIndicator size="large" color={c.primaire} />
      </View>
    );
  }

  // 2) Permission non accordée : explication, puis demande ou réglages
  if (!permission.granted) {
    const refuse = permission.status === 'denied';
    return (
      <View style={[styles.centre, { backgroundColor: c.fond }]}>
        <View style={[styles.carte, { backgroundColor: c.surface, borderColor: c.bordure }]}>
          <Ionicons name={refuse ? 'videocam-off-outline' : 'camera-outline'} size={48} color={c.primaire} />
          <Text style={[styles.titre, { color: c.texte }]}>
            {refuse ? 'Accès à la caméra refusé' : 'Autoriser la caméra'}
          </Text>
          <Text style={[styles.texte, { color: c.texteSecondaire }]}>
            {refuse
              ? "Sans la caméra, l'application ne peut pas lire les codes-barres. Vous pouvez autoriser l'accès dans les réglages du téléphone, ou saisir le code à la main."
              : "La caméra sert uniquement à lire les codes-barres et QR codes de vos articles. Aucune photo n'est enregistrée."}
          </Text>
          {permission.canAskAgain && (
            <Bouton titre={refuse ? 'Réessayer' : 'Autoriser'} icone="camera" onPress={demanderPermission} />
          )}
          {refuse && (
            <Bouton
              titre="Ouvrir les réglages"
              icone="settings-outline"
              variante="contour"
              onPress={() => Linking.openSettings()}
            />
          )}
        </View>
        {refuse && (
          <SaisieManuelle valeur={codeManuel} onChange={setCodeManuel} onValider={validerSaisie} />
        )}
      </View>
    );
  }

  // 3) Permission accordée : caméra (montée seulement si l'onglet est affiché)
  return (
    <View style={[styles.plein, { backgroundColor: c.fond }]}>
      <BanniereReseau />
      <View style={styles.zoneCamera}>
        {estAffiche && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'code93', 'itf14', 'codabar', 'datamatrix', 'pdf417', 'aztec'],
            }}
            onBarcodeScanned={surScan}
          />
        )}
        <View style={[styles.viseur, { borderColor: c.corail }]} pointerEvents="none" />
        <Text style={styles.consigne}>Placez le code dans le cadre</Text>
      </View>
      <SaisieManuelle valeur={codeManuel} onChange={setCodeManuel} onValider={validerSaisie} />
    </View>
  );
}

/** Champ de secours pour taper le code (code abîmé, émulateur sans caméra...). */
function SaisieManuelle(props: { valeur: string; onChange: (v: string) => void; onValider: () => void }) {
  const c = useCouleurs();
  return (
    <View style={[styles.saisie, { backgroundColor: c.surface, borderColor: c.bordure }]}>
      <TextInput
        value={props.valeur}
        onChangeText={props.onChange}
        placeholder="Ou saisir le code à la main"
        placeholderTextColor={c.texteSecondaire}
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={props.onValider}
        accessibilityLabel="Saisir le code à la main"
        style={[styles.champ, { color: c.texte, borderColor: c.bordure, backgroundColor: c.fond }]}
      />
      <Bouton titre="Ouvrir" onPress={props.onValider} desactive={!props.valeur.trim()} />
    </View>
  );
}

const styles = StyleSheet.create({
  plein: { flex: 1 },
  centre: { flex: 1, justifyContent: 'center', padding: espace.m, gap: espace.m },
  carte: {
    borderWidth: 1,
    borderRadius: rayon.m,
    padding: espace.l,
    gap: espace.m,
    alignItems: 'stretch',
  },
  titre: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  texte: { fontSize: 16, lineHeight: 22, textAlign: 'center' },
  zoneCamera: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  viseur: {
    width: '75%',
    aspectRatio: 1.4,
    borderWidth: 4,
    borderRadius: rayon.m,
  },
  consigne: {
    position: 'absolute',
    bottom: espace.l,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: espace.m,
    paddingVertical: espace.s,
    borderRadius: rayon.pilule,
    overflow: 'hidden',
  },
  saisie: {
    flexDirection: 'row',
    gap: espace.s,
    padding: espace.m,
    borderWidth: 1,
    borderRadius: rayon.m,
    margin: espace.s,
  },
  champ: {
    flex: 1,
    minHeight: TACTILE_MIN,
    borderWidth: 1.5,
    borderRadius: rayon.s,
    paddingHorizontal: espace.m,
    fontSize: 17,
  },
});
