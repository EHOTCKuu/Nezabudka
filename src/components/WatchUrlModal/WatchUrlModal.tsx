import React from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { s } from '../../styles/movie-details.styles';

interface WatchUrlModalProps {
  isVisible: boolean;
  isDark: boolean;
  textColor: string;
  tempUrl: string;
  hasUrl: boolean;
  onChangeUrl: (text: string) => void;
  onOpenLink: () => void;
  onCopy: () => void;
  onClose: () => void;
  onSave: () => void;
}

export const WatchUrlModal = ({
  isVisible, isDark, textColor, tempUrl, hasUrl,
  onChangeUrl, onOpenLink, onCopy, onClose, onSave,
}: WatchUrlModalProps) => {
  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={s.modalOverlay}>
        <View style={[s.modalContent, { backgroundColor: isDark ? '#1c1c1e' : '#fff' }]}>
          <Text style={[s.modalTitle, { color: textColor, textAlign: 'center' }]}>
            Ссылка на просмотр
          </Text>
          <TextInput
            style={[
              s.modalInputFull,
              {
                backgroundColor: isDark ? '#2c2c2e' : '#f2f2f7',
                color: textColor,
                textAlign: 'center',
                fontSize: 15,
                height: 50,
                marginBottom: 20,
                width: '100%',
                paddingHorizontal: 15,
              }
            ]}
            value={tempUrl}
            onChangeText={onChangeUrl}
            placeholder="https://example.com"
            placeholderTextColor="#666"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          {hasUrl ? (
            <View style={s.linkActionRow}>
              <TouchableOpacity
                style={[s.linkActionBtn, { backgroundColor: '#5856D6' }]}
                onPress={onOpenLink}
              >
                <Ionicons name="earth" size={18} color="#fff" />
                <Text style={s.linkActionText}>Перейти</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.linkActionBtn, { backgroundColor: '#34c759' }]}
                onPress={onCopy}
              >
                <Ionicons name="copy" size={18} color="#fff" />
                <Text style={s.linkActionText}>Копировать</Text>
              </TouchableOpacity>
            </View>
          ) : null}
          <View style={[s.modalButtons, { marginTop: 20, justifyContent: 'center' }]}>
            <TouchableOpacity
              onPress={onClose}
              style={[s.modalBtn, { flex: 1 }]}
            >
              <Text style={{ color: '#fff', textAlign: 'center' }}>Отмена</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSave}
              style={[s.modalBtn, { backgroundColor: '#007AFF', flex: 1 }]}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold', textAlign: 'center' }}>Сохранить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
