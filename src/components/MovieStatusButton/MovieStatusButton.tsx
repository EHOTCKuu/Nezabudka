import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MovieStatus, useMovieStore } from '../../store';
import { statusButtonStyles as styles } from './MovieStatusButton.styles';
import * as Haptics from '../../utils/haptics';
interface MovieStatusButtonProps {
  status: MovieStatus;
  onPress: () => void;
  isDark: boolean;
  isLocked?: boolean;
}
const STATUS_LABELS: Record<MovieStatus, string> = {
  watched: 'СМОТРЕЛ',
  watching: 'СМОТРЮ',
  unwatched: 'В ОЧЕРЕДИ',
};
export const MovieStatusButton = ({ status, onPress, isDark, isLocked = false }: MovieStatusButtonProps) => {
  const { statusColors, isVibrationEnabled } = useMovieStore();
  const activeColor = statusColors[status];
  const handlePress = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };
  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={{ height: '100%' }}
    >
      <View style={[
        styles.statusBadge,
        { backgroundColor: activeColor + 'CC' },
        isLocked && { backgroundColor: '#7f8c8dCC', opacity: 0.7 }
      ]}>
        <Text
          numberOfLines={1}
          style={[styles.statusText, { color: isDark ? '#fff' : '#000' }]}
        >
          {STATUS_LABELS[status]}
        </Text>
      </View>
    </TouchableOpacity>
  );
};
