import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import EcranChargement from '../components/EcranChargement';
import { InventaireProvider } from '../state/InventaireContext';
import { useCouleurs } from '../theme';

/**
 * Layout racine : une pile (Stack) qui contient
 *  - le groupe d'onglets (Liste / Scan)
 *  - l'écran Fiche, qui s'ouvre par-dessus les onglets.
 */
export default function RootLayout() {
  const schema = useColorScheme();
  const c = useCouleurs();
  const base = schema === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primaire,
      background: c.fond,
      card: c.surface,
      text: c.texte,
      border: c.bordure,
      notification: c.corail,
    },
  };

  return (
    <SafeAreaProvider>
      <InventaireProvider>
        <ThemeProvider value={theme}>
          <Stack screenOptions={{ headerTitleStyle: { fontWeight: '700' } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            {/* dangerouslySingular : une seule Fiche à la fois dans la pile (pas de doublons) */}
            <Stack.Screen name="fiche/[code]" options={{ title: 'Fiche article' }} dangerouslySingular />
          </Stack>
          <EcranChargement />
          <StatusBar style="auto" />
        </ThemeProvider>
      </InventaireProvider>
    </SafeAreaProvider>
  );
}
