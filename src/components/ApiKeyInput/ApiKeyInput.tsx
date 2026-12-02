import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { s } from './ApiKeyInput.styles';

interface ApiKeyInputProps {
  value: string;
  onChangeText: (text: string) => void;
  isDark: boolean;
}

export const ApiKeyInput = ({ value, onChangeText, isDark }: ApiKeyInputProps) => {
  return (
    <View style={s.apiKeyContainer}>
      <Text style={[s.apiKeyLabel, { color: '#8E8E93' }]}>
        Код доступа к API Кинопоиска
      </Text>
      <TextInput
        style={[
          s.apiKeyInput,
          {
            backgroundColor: isDark ? '#1c1c1e' : '#FFFFFF',
            borderColor: isDark ? '#333' : '#E5E5EA',
            color: isDark ? '#FFF' : '#000',
          }
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder="Вставьте ваш X-API-KEY"
        placeholderTextColor={isDark ? '#666' : '#999'}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
      />
      <Text style={[s.apiKeyHint, { color: isDark ? '#444' : '#8E8E93' }]}>
        Получите бесплатный ключ на https://api.poiskkino.dev/documentation
      </Text>
    </View>
  );
};
