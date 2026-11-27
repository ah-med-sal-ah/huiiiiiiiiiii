import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { rayon, TACTILE_MIN, useCouleurs } from '../theme';

type Props = {
  titre: string;
  onPress: () => void;
  variante?: 'primaire' | 'corail' | 'contour';
  icone?: keyof typeof Ionicons.glyphMap;
  desactive?: boolean;
};

/** Bouton réutilisable : hauteur minimale de 48 px pour être facile à toucher. */
export default function Bouton({ titre, onPress, variante = 'primaire', icone, desactive }: Props) {
  const c = useCouleurs();
  const fond = variante === 'primaire' ? c.primaire : variante === 'corail' ? c.corail : 'transparent';
  const texte = variante === 'primaire' ? c.surPrimaire : variante === 'corail' ? c.surCorail : c.primaire;

  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityLabel={titre}
      accessibilityState={{ disabled: !!desactive }}
      style={({ pressed }) => [
        styles.bouton,
        { backgroundColor: fond, borderColor: variante === 'contour' ? c.primaire : fond },
        (pressed || desactive) && { opacity: desactive ? 0.45 : 0.8 },
      ]}
    >
      {icone && <Ionicons name={icone} size={22} color={texte} />}
      <Text style={[styles.texte, { color: texte }]}>{titre}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    minHeight: TACTILE_MIN,
    paddingHorizontal: 20,
    borderRadius: rayon.m,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  texte: {
    fontSize: 17,
    fontWeight: '700',
  },
});
