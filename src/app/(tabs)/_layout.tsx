import { Ionicons } from '@expo/vector-icons';
import Tabs from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCouleurs } from '../../theme';

/** Barre d'onglets en bas de l'écran : Liste et Scan. */
export default function TabsLayout() {
  const c = useCouleurs();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.primaire,
        tabBarInactiveTintColor: c.texteSecondaire,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.bordure,
          // 64 px de barre + la zone de sécurité du bas (barre de gestes)
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600' },
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Liste',
          headerTitle: 'Inventaire',
          tabBarIcon: ({ focused, size }) => <Ionicons name="list" color={focused ? c.primaire : c.texteSecondaire} size={size} />,
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          headerTitle: 'Scanner un code',
          tabBarIcon: ({ focused, size }) => <Ionicons name="barcode-outline" color={focused ? c.primaire : c.texteSecondaire} size={size} />,
        }}
      />
    </Tabs>
  );
}
