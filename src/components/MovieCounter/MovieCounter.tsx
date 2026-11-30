import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useMovieStore, MovieStatus } from '../../../src/store';
import { getCounterStyles } from './MovieCounter.styles';
import * as Haptics from '../../utils/haptics';
interface MovieCounterProps {
  isDark: boolean;
  onStatusSelect: (status: MovieStatus | 'all') => void;
}
export const MovieCounter: React.FC<MovieCounterProps> = ({ isDark, onStatusSelect }) => {
  const { movies, statusColors, isVibrationEnabled } = useMovieStore();
  const styles = useMemo(() => getCounterStyles(isDark), [isDark]);
  const totalCount = movies.length;
  const watchedCount = movies.filter(m => m.status === 'watched').length;
  const watchingCount = movies.filter(m => m.status === 'watching').length;
  const unwatchedCount = movies.filter(m => m.status === 'unwatched').length;
  const handlePress = async (status: MovieStatus | 'all') => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
    onStatusSelect(status);
  };
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.indicatorItem}
        onPress={() => handlePress('all')}
        activeOpacity={0.7}
      >
        <Text style={[styles.number, { color: isDark ? '#fff' : '#000' }]}>Всего в списке: {totalCount}</Text>
      </TouchableOpacity>
      <View style={styles.separator} />
      <TouchableOpacity
        style={styles.indicatorItem}
        onPress={() => handlePress('watched')}
        activeOpacity={0.7}
      >
        <View style={[styles.circle, { backgroundColor: statusColors.watched }]} />
        <Text style={[styles.number, { color: isDark ? '#fff' : '#000' }]}>{watchedCount}</Text>
      </TouchableOpacity>
      <View style={styles.separator} />
      <TouchableOpacity
        style={styles.indicatorItem}
        onPress={() => handlePress('watching')}
        activeOpacity={0.7}
      >
        <View style={[styles.circle, { backgroundColor: statusColors.watching }]} />
        <Text style={[styles.number, { color: isDark ? '#fff' : '#000' }]}>{watchingCount}</Text>
      </TouchableOpacity>
      <View style={styles.separator} />
      <TouchableOpacity
        style={styles.indicatorItem}
        onPress={() => handlePress('unwatched')}
        activeOpacity={0.7}
      >
        <View style={[styles.circle, { backgroundColor: statusColors.unwatched }]} />
        <Text style={[styles.number, { color: isDark ? '#fff' : '#000' }]}>{unwatchedCount}</Text>
      </TouchableOpacity>
    </View>
  );
};
