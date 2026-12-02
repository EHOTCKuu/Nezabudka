import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { isSeriesType } from '../../api/movieSearch';
import { styles as mainStyles } from '../../styles/styles';
import { AddMovieButton } from '../AddMovieButton/AddMovieButton';

interface SearchResultItemProps {
  item: any;
  isDark: boolean;
  themeColors: { text: string; accent: string };
  isExist: boolean;
  onPress: (item: any) => void;
  onAdd: (item: any) => void;
}

export const SearchResultItem = ({ item, isDark, themeColors, isExist, onPress, onAdd }: SearchResultItemProps) => {
  const movieTitle = item.name || item.alternativeName;
  return (
    <TouchableOpacity
      style={[mainStyles.movieItem, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
      onPress={() => onPress(item)}
    >
      {item.poster?.previewUrl ? (
        <Image source={{ uri: item.poster.previewUrl }} style={StyleSheet.absoluteFill} blurRadius={15} />
      ) : (
        <View style={isSeriesType(item.type) ? mainStyles.gradientSeries : mainStyles.gradientMovie} />
      )}
      <View style={[mainStyles.cardContent, { backgroundColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)' }]}>
        <Image source={{ uri: item.poster?.previewUrl || 'https://placeholder.com' }} style={mainStyles.miniPoster} />
        <View style={mainStyles.movieInfo}>
          <Text style={[mainStyles.movieTitle, { color: themeColors.text }]} numberOfLines={2}>{movieTitle}</Text>
          <Text style={[mainStyles.movieYearText, { color: isDark ? '#aaa' : '#666' }]}>{item.year} год</Text>
          <Text style={{
            color: isDark ? '#f1c40f' : '#d69e00',
            fontWeight: 'bold',
            marginTop: 4
          }}>
            ★ {item.rating?.kp?.toFixed(1) || '0.0'}
          </Text>
        </View>
        <View style={{ width: 10 }} />
        <AddMovieButton
          isExist={isExist}
          isDark={isDark}
          accentColor={themeColors.accent}
          movieTitle={movieTitle}
          onPress={() => onAdd(item)}
        />
      </View>
    </TouchableOpacity>
  );
};
