import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../../styles/explore.styles';

interface StatsCardProps {
  progress: number;
  isDark: boolean;
  textColor: string;
  accentColor: string;
}

export const StatsCard = ({ progress, isDark, textColor, accentColor }: StatsCardProps) => {
  return (
    <View style={[
      styles.mainCard,
      { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFF' },
      !isDark && { elevation: 3, shadowOpacity: 0.1, borderColor: '#EEE' }
    ]}>
      <Text style={[styles.cardLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : '#999' }]}>ЗАВЕРШЕНО</Text>
      <Text style={[styles.progressValue, { color: textColor }]}>{progress}%</Text>
      <View style={[styles.progressBarBg, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#EEE' }]}>
        <View style={[
          styles.progressBarFill,
          {
            width: `${progress}%`,
            backgroundColor: accentColor,
            shadowColor: accentColor,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: isDark ? 0.5 : 0,
            shadowRadius: 5,
          }
        ]} />
      </View>
    </View>
  );
};
