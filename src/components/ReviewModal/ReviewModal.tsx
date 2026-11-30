import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { getReviewModalStyles } from './ReviewModal.styles';
import { useMovieStore } from '../../store';
import * as Haptics from '../../utils/haptics';
interface ReviewModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (rating: number, notes: string) => void;
  initialRating: number;
  initialNotes: string;
  isDark: boolean;
}
export const ReviewModal: React.FC<ReviewModalProps> = ({
  isVisible,
  onClose,
  onSave,
  initialRating,
  initialNotes,
  isDark,
}) => {
  const [rating, setRating] = useState(initialRating);
  const [notes, setNotes] = useState(initialNotes);
  const styles = useMemo(() => getReviewModalStyles(isDark), [isDark]);
  const activeColor = isDark ? Colors.dark.accent : Colors.light.accent;
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  const [wasVisible, setWasVisible] = useState(false);
  if (isVisible !== wasVisible) {
    setWasVisible(isVisible);
    if (isVisible) {
      setRating(initialRating);
      setNotes(initialNotes);
    }
  }
  const handleRating = async (star: number) => {
    if (isVibrationEnabled) await Haptics.select();
    setRating(star);
  };
  const handleSave = async () => {
    if (isVibrationEnabled) await Haptics.notify(Haptics.NotificationFeedbackType.Success);
    onSave(rating, notes);
  };
  const handleCancel = async () => {
    if (isVibrationEnabled) await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };
  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            Ваш отзыв
          </Text>
          <Text style={styles.label}>
            Ваша оценка:
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => handleRating(star)}>
                <Ionicons
                  name={star <= rating ? "star" : "star-outline"}
                  size={32}
                  color={star <= rating ? '#f1c40f' : (isDark ? '#444' : '#ccc')}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.label, { marginTop: 15 }]}>
            Заметка или рецензия:
          </Text>
          <TextInput
            style={styles.textInput}
            placeholder="Напишите здесь свои впечатления от просмотра..."
            placeholderTextColor={isDark ? '#666' : '#999'}
            multiline
            numberOfLines={4}
            value={notes}
            onChangeText={setNotes}
            textAlignVertical="top"
          />
          <View style={styles.buttonsRow}>
            <TouchableOpacity onPress={handleCancel} style={[styles.btn, { backgroundColor: 'rgba(150,150,150,0.2)' }]}>
              <Text style={{ color: isDark ? '#fff' : '#000' }}>Отмена</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.btn, { backgroundColor: activeColor }]}
            >
              <Text style={[styles.btnText, { color: isDark ? '#000' : '#fff' }]}>
                Сохранить
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
