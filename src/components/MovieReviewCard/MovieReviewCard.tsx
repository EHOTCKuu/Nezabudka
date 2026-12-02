import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MovieReviewCardProps {
  userRating?: number;
  userNotes?: string;
  isDark: boolean;
  textColor: string;
}

export const MovieReviewCard = ({ userRating, userNotes, isDark, textColor }: MovieReviewCardProps) => {
  const rating = userRating ?? 0;
  return (
    <View style={{
      marginTop: 12,
      padding: 16,
      borderRadius: 16,
      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF',
      borderWidth: 1,
      borderColor: isDark ? '#2c2c2e' : '#e5e5ea',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0 : 0.05,
      shadowRadius: 5,
      elevation: 2,
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Ionicons name="book-outline" size={24} color={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'} />
        {rating > 0 && (
          <View style={{ flexDirection: 'row', gap: 2 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name="star"
                size={16}
                color={star <= rating ? '#f1c40f' : (isDark ? '#333' : '#e5e5ea')}
              />
            ))}
          </View>
        )}
      </View>
      {userNotes ? (
        <Text style={{ color: textColor, fontSize: 14, lineHeight: 22, fontStyle: 'italic' }}>
          «{userNotes}»
        </Text>
      ) : (
        <Text style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#999', fontSize: 14, fontStyle: 'italic' }}>
          Оценка поставлена, но текст заметки не добавлен.
        </Text>
      )}
    </View>
  );
};
