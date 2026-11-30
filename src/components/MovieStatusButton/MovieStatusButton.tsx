import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MovieStatus, useMovieStore } from '../../store';
import { statusButtonStyles as styles } from './MovieStatusButton.styles';
import * as Haptics from '../../utils/haptics';
interface MovieStatusButtonProps {
  status: MovieStatus;
  onPress: () => void;
  isDark: boolean;
}
export const MovieStatusButton = ({ status, onPress, isDark }: MovieStatusButtonProps) => {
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
        { backgroundColor: activeColor + 'CC' }
      ]}>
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
