import React, { useMemo } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../src/styles/colors';
import { getSearchStyles } from './SearchBar.styles';
import * as Haptics from '../../utils/haptics';
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  isDark: boolean;
}
export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  placeholder = "Название...",
  isDark,
}) => {
  const styles = useMemo(() => getSearchStyles(isDark), [isDark]);
  const activeColor = isDark ? Colors.dark.accent : Colors.light.accent;
  const iconColor = isDark ? activeColor : '#1C1C1E';
  const handleSubmit = async () => {
    await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    onSubmit();
  };
  return (
    <View style={styles.searchBarContainer}>
      <TextInput
        style={styles.inputInline}
        placeholder={placeholder}
        placeholderTextColor={isDark ? '#666' : '#999'}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
      />
      <TouchableOpacity style={styles.searchIconBtn} onPress={handleSubmit}>
        <Ionicons name="search" size={22} color={iconColor} />
      </TouchableOpacity>
    </View>
  );
};
