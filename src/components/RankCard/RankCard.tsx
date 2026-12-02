import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../../styles/explore.styles';

interface RankCardProps {
  rank: { name: string; icon: string };
  isDark: boolean;
  accentColor: string;
}

export const RankCard = ({ rank, isDark, accentColor }: RankCardProps) => {
  return (
    <View style={[
      styles.rankCard,
      {
        backgroundColor: isDark ? 'rgba(10, 255, 116, 0.1)' : 'rgba(0, 122, 255, 0.05)',
        borderWidth: 1,
        borderColor: isDark ? 'rgba(10, 255, 116, 0.2)' : 'rgba(0, 122, 255, 0.1)',
      }
    ]}>
      <Text style={styles.rankIcon}>{rank.icon}</Text>
      <View>
        <Text style={[styles.rankTitle, { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#666' }]}>ВАШ РАНГ:</Text>
        <Text style={[styles.rankName, { color: accentColor }]}>{rank.name}</Text>
      </View>
    </View>
  );
};
