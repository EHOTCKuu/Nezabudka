import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { getSegmentedFilterStyles } from './SegmentedFilter.styles';
import { Colors } from '../../../src/styles/colors';
import * as Haptics from '../../utils/haptics';
interface SegmentedFilterProps<T extends string> {
  options: { value: T; label: string }[];
  selectedValue: T;
  onSelect: (value: T) => void;
  isDark: boolean;
}
export const SegmentedFilter = <T extends string>({
  options,
  selectedValue,
  onSelect,
  isDark,
}: SegmentedFilterProps<T>) => {
  const styles = useMemo(() => getSegmentedFilterStyles(isDark), [isDark]);
  const activeColor = isDark ? Colors.dark.accent : Colors.light.accent;
  const handleSelect = async (value: T) => {
    await Haptics.select();
    onSelect(value);
  };
  return (
    <View style={styles.radioGroup}>
      {options.map((option) => {
        const isActive = selectedValue === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.radioButton,
              isActive && { backgroundColor: activeColor, borderColor: activeColor }
            ]}
            onPress={() => handleSelect(option.value)}
          >
            <Text style={[styles.radioText, isActive && styles.radioTextActive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
