import * as Haptics from '../../utils/haptics';
export const useHaptics = (isVibrationEnabled: boolean) => {
  const triggerLight = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
  };
  const triggerSuccess = async () => {
    if (isVibrationEnabled) {
      await Haptics.notify(Haptics.NotificationFeedbackType.Success);
    }
  };
  return { triggerLight, triggerSuccess };
};
