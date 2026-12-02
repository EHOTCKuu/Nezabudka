import React from 'react';
import { View, Text } from 'react-native';
import { Movie } from '../../store';
import { s } from '../../styles/movie-details.styles';

interface MovieStatsRowProps {
  movie: Movie;
  isDark: boolean;
  textColor: string;
}

export const MovieStatsRow = ({ movie, isDark, textColor }: MovieStatsRowProps) => {
  const labelColor = isDark ? 'rgba(255,255,255,0.5)' : '#999';
  return (
    <View style={s.rowStats}>
      <View style={s.statItem}>
        <Text style={[s.statLabel, { color: labelColor }]}>КП</Text>
        <Text style={[s.statValue, { color: textColor }]}>{movie.ratingKP?.toFixed(1) || '—'}</Text>
      </View>
      <View style={s.statItem}>
        <Text style={[s.statLabel, { color: labelColor }]}>IMDb</Text>
        <Text style={[s.statValue, { color: textColor }]}>{movie.ratingIMDb?.toFixed(1) || '—'}</Text>
      </View>
      {movie.type === 'movie' && movie.duration && (
        <View style={s.statItem}>
          <Text style={[s.statLabel, { color: labelColor }]}>ВРЕМЯ</Text>
          <Text style={[s.statValue, { color: textColor }]}>{movie.duration}м</Text>
        </View>
      )}
    </View>
  );
};
