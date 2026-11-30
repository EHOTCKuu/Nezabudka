import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import * as Haptics from '../../utils/haptics';
import { Movie, useMovieStore } from '../../store';
import { seriesStyles as styles } from './SeriesProgress.styles';
interface SeriesProgressProps {
  item: Movie;
  isDark: boolean;
  onEdit: (item: Movie) => void;
  onIncrement: (id: string) => void;
}
export const SeriesProgress = ({ item, isDark, onEdit, onIncrement }: SeriesProgressProps) => {
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  const activeColor = isDark ? '#2ecc71' : '#007AFF';
  const bgColor = isDark ? 'rgba(46, 204, 113, 0.2)' : 'rgba(0, 122, 255, 0.1)';
  const borderColor = isDark ? 'rgba(46, 204, 113, 0.4)' : 'rgba(0, 122, 255, 0.2)';
  const handleIncrement = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
    onIncrement(item.id);
  };
  const handleEditPress = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Medium);
    }
    onEdit(item);
  };
  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleEditPress}
      >
        <Text style={[
          styles.badge,
          { backgroundColor: bgColor, borderColor, color: activeColor }
        ]}>
          S{item.season} E{item.episode} ✎
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.plusBtn,
          { backgroundColor: isDark ? 'rgba(46, 204, 113, 0.1)' : 'transparent', borderColor: activeColor }
        ]}
        onPress={handleIncrement}
      >
        <Text style={[styles.plusText, { color: activeColor }]}>
          +1 Epi
        </Text>
      </TouchableOpacity>
    </View>
  );
};
