import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export type ImpactStyle = Haptics.ImpactFeedbackStyle;
export type NotificationType = Haptics.NotificationFeedbackType;

const run = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch {
    return;
  }
};

export const impact = (style: ImpactStyle = Haptics.ImpactFeedbackStyle.Medium) => {
  if (Platform.OS === 'web') return Promise.resolve();
  if (Platform.OS === 'android') {
    const androidStyle = style === Haptics.ImpactFeedbackStyle.Heavy
      ? Haptics.AndroidHaptics.Confirm
      : style === Haptics.ImpactFeedbackStyle.Light
        ? Haptics.AndroidHaptics.Context_Click
        : Haptics.AndroidHaptics.Toggle_On;
    return run(() => Haptics.performAndroidHapticsAsync(androidStyle));
  }
  return run(() => Haptics.impactAsync(style));
};

export const notify = (type: NotificationType = Haptics.NotificationFeedbackType.Success) => {
  if (Platform.OS === 'web') return Promise.resolve();
  if (Platform.OS === 'android') {
    const androidType = type === Haptics.NotificationFeedbackType.Error
      ? Haptics.AndroidHaptics.Reject
      : type === Haptics.NotificationFeedbackType.Warning
        ? Haptics.AndroidHaptics.Long_Press
        : Haptics.AndroidHaptics.Confirm;
    return run(() => Haptics.performAndroidHapticsAsync(androidType));
  }
  return run(() => Haptics.notificationAsync(type));
};

export const select = () => {
  if (Platform.OS === 'web') return Promise.resolve();
  if (Platform.OS === 'android') {
    return run(() => Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Segment_Tick));
  }
  return run(() => Haptics.selectionAsync());
};

export const ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle;
export const NotificationFeedbackType = Haptics.NotificationFeedbackType;