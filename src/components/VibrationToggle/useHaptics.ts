import * as Haptics from '../../utils/haptics';
export const useHaptics = (isVibrationEnabled: boolean) => {
  const triggerLight = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
  };
  const triggerMedium = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Medium);
    }
  };
  const triggerHeavy = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Heavy);
    }
  };
  const triggerSuccess = async () => {
    if (isVibrationEnabled) {
      await Haptics.notify(Haptics.NotificationFeedbackType.Success);
    }
  };
  const triggerWarning = async () => {
    if (isVibrationEnabled) {
      await Haptics.notify(Haptics.NotificationFeedbackType.Warning);
    }
  };
  const triggerError = async () => {
    if (isVibrationEnabled) {
      await Haptics.notify(Haptics.NotificationFeedbackType.Error);
    }
  };
  const triggerSelect = async () => {
    if (isVibrationEnabled) {
      await Haptics.select();
    }
  };
  return {
    triggerLight,
    triggerMedium,
    triggerHeavy,
    triggerSuccess,
    triggerWarning,
    triggerError,
    triggerSelect,
  };
};
