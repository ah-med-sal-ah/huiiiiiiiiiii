import * as Haptics from 'expo-haptics';

/** Vibration de succès : code scanné, mouvement accepté, article créé. */
export function vibrerSucces() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** Vibration différente pour un refus : sortie impossible, formulaire invalide. */
export function vibrerRefus() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}
