import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie, useMovieStore } from '../../store';
import { getModalStyles } from './ProgressModal.styles';
import * as Haptics from '../../utils/haptics';
interface ProgressModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (movieId: Movie['id'], season: number, episode: number) => void;
  movieId: Movie['id'];
  initialSeason: number;
  initialEpisode: number;
  themeColors: {
    text: string;
  };
  isDark: boolean;
}
export const ProgressModal: React.FC<ProgressModalProps> = ({
  isVisible,
  onClose,
  onSave,
  movieId,
  initialSeason,
  initialEpisode,
  themeColors,
  isDark,
}) => {
  const [season, setSeason] = useState<string>(String(initialSeason));
  const [episode, setEpisode] = useState<string>(String(initialEpisode));
  const [wasVisible, setWasVisible] = useState(false);
  const styles = useMemo(() => getModalStyles(isDark), [isDark]);
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  if (isVisible !== wasVisible) {
    setWasVisible(isVisible);
    if (isVisible) {
      setSeason(String(initialSeason));
      setEpisode(String(initialEpisode));
    }
  }
  const handleDecrement = async (setter: React.Dispatch<React.SetStateAction<string>>) => {
    if (isVibrationEnabled) await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    setter(prev => String(Math.max(1, Number(prev) - 1)));
  };
  const handleIncrement = async (setter: React.Dispatch<React.SetStateAction<string>>) => {
    if (isVibrationEnabled) await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    setter(prev => String(Number(prev) + 1));
  };
  const handleSave = async () => {
    if (isVibrationEnabled) await Haptics.notify(Haptics.NotificationFeedbackType.Success);
    onSave(movieId, Number(season), Number(episode));
    onClose();
  };
  const handleCancel = async () => {
    if (isVibrationEnabled) await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };
  const renderStepper = (
    label: string,
    value: string,
    setValue: React.Dispatch<React.SetStateAction<string>>
  ) => (
    <View style={styles.modalInputGroup}>
      <Text style={styles.modalInputLabel}>{label}</Text>
      <View style={styles.stepperContainer}>
        <TouchableOpacity style={styles.stepperBtn} onPress={() => handleDecrement(setValue)}>
          <Ionicons name="remove" size={20} color={themeColors.text} />
        </TouchableOpacity>
        <TextInput
          style={[styles.stepperInput, { color: themeColors.text }]}
          keyboardType="numeric"
          value={value}
          onChangeText={setValue}
        />
        <TouchableOpacity style={styles.stepperBtn} onPress={() => handleIncrement(setValue)}>
          <Ionicons name="add" size={20} color={themeColors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={[styles.modalTitle, { color: themeColors.text }]}>
            Изменить прогресс
          </Text>
          {renderStepper('Сезон:', season, setSeason)}
          {renderStepper('Серия:', episode, setEpisode)}
          <View style={styles.modalButtons}>
            <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Отмена</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>ОК</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
