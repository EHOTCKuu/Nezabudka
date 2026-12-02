import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { s } from '../../styles/movie-details.styles';

interface DetailHeaderProps {
  title: string;
  isDark: boolean;
  textColor: string;
  onBack: () => void;
  onOpenSettings: () => void;
}

export const DetailHeader = ({ title, isDark, textColor, onBack, onOpenSettings }: DetailHeaderProps) => {
  return (
    <View style={s.header}>
      <TouchableOpacity
        onPress={onBack}
        style={[s.backBtn, !isDark && { backgroundColor: 'rgba(0,0,0,0.1)' }]}
      >
        <Ionicons name="arrow-back" size={24} color={isDark ? '#FFF' : '#000'} />
      </TouchableOpacity>
      <View style={{ width: 10 }} />
      <Text style={[s.headerTitle, { color: textColor }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={{ width: 40 }} />
      <TouchableOpacity onPress={onOpenSettings} style={{ padding: 5 }}>
        <Ionicons name="settings-outline" size={24} color={textColor} />
      </TouchableOpacity>
    </View>
  );
};
