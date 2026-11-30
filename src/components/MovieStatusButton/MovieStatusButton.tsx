import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MovieStatus, useMovieStore } from '../../store';
import { statusButtonStyles as styles } from './MovieStatusButton.styles';
import * as Haptics from '../../utils/haptics';
interface MovieStatusButtonProps {
  status: MovieStatus;
  onPress: () => void;
  isDark: boolean;
  isLocked?: boolean;
}
export const MovieStatusButton = ({ status, onPress, isDark, isLocked = false }: MovieStatusButtonProps) => {
  const { statusColors, isVibrationEnabled } = useMovieStore();
  const activeColor = statusColors[status];
  const getStatusLabel = () => {
    switch (status) {
      case 'watched': return 'СМОТРЕЛ';
      case 'watching': return 'СМОТРЮ';
      default: return 'В ОЧЕРЕДИ';
    }
  };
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
        {isLocked && (
          <Ionicons name="lock-closed" size={20} color={isDark ? '#fff' : '#000'} style={{ marginBottom: 6 }} />
        )}
        <Text
          numberOfLines={1}
          style={[styles.statusText, { color: isDark ? '#fff' : '#000' }]}
        >
          {getStatusLabel()}
        </Text>
      </View>
    </TouchableOpacity>
  );
};
