import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from '../../utils/haptics';
import { useMovieStore } from '../../store';
import { modalStyles as styles } from './DeleteModal.styles';
interface DeleteMovieModalProps {
  movieId: string | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
  isDark: boolean;
  themeColors: { text: string };
}
export function DeleteModal({
  movieId,
  onClose,
  onConfirm,
  isDark,
  themeColors,
}: DeleteMovieModalProps) {
  const [countdown, setCountdown] = useState(10);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  const [prevMovieId, setPrevMovieId] = useState<string | null>(null);
  if (movieId !== prevMovieId) {
    setPrevMovieId(movieId);
    if (movieId) {
      setCountdown(9);
    }
  }
  useEffect(() => {
    if (movieId && isVibrationEnabled) {
      Haptics.notify(Haptics.NotificationFeedbackType.Warning);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);
  useEffect(() => {
    if (!movieId) return;
    timerRef.current = setTimeout(() => {
      onConfirm(movieId);
    }, 10000);
    intervalRef.current = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [movieId, onConfirm]);
  if (!movieId) return null;
  const handleManualDelete = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Heavy);
    }
    onConfirm(movieId);
  };
  const handleClose = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
    onClose();
  };
  return (
    <Modal visible={!!movieId} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.content, { backgroundColor: isDark ? '#1c1c1e' : '#fff' }]}>
          <TouchableOpacity style={styles.closeBtn} onPress={handleClose} hitSlop={10}>
            <Ionicons
              name="close"
              size={24}
              color={isDark ? 'rgba(255,255,255,0.5)' : '#999'}
            />
          </TouchableOpacity>
          <Text style={[styles.title, { color: themeColors.text }]}>Удаление фильма</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255,255,255,0.7)' : '#666' }]}>
            Фильм будет удален через {countdown} сек.
          </Text>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleManualDelete} activeOpacity={0.7}>
            <Text style={styles.deleteBtnText}>ДА, УДАЛИТЬ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
