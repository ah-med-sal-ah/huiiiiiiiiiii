import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { espace, rayon, TACTILE_MIN, useCouleurs } from '../theme';

type Props = TextInputProps & {
  label: string;
  erreur?: string;
};

/** Champ de saisie avec un libellé au-dessus et le message d'erreur en dessous. */
export default function Champ({ label, erreur, style, ...reste }: Props) {
  const c = useCouleurs();
  return (
    <View style={styles.bloc}>
      <Text style={[styles.label, { color: c.texte }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.texteSecondaire}
        style={[
          styles.champ,
          { color: c.texte, backgroundColor: c.surface, borderColor: erreur ? c.erreur : c.bordure },
          style,
        ]}
        {...reste}
      />
      {erreur ? (
        <Text style={[styles.erreur, { color: c.erreur }]} accessibilityLiveRegion="polite">
          {erreur}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: espace.xs },
  label: { fontSize: 16, fontWeight: '600' },
  champ: {
    minHeight: TACTILE_MIN,
    borderWidth: 1.5,
    borderRadius: rayon.s,
    paddingHorizontal: espace.m,
    fontSize: 17,
  },
  erreur: { fontSize: 14, fontWeight: '500' },
});
