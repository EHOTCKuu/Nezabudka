import { useRef, useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie, MovieStatus, useMovieStore } from '../../store';
import { MovieStatusButton } from '../MovieStatusButton/MovieStatusButton';
import { styles as globalStyles } from '../../styles/styles';
import { SeriesProgress } from '../SeriesProgress/SeriesProgress';
import { HoldSwipeable, HoldSwipeableHandle } from '../HoldSwipeable/HoldSwipeable';
import * as Haptics from '../../utils/haptics';

const SWIPE_HINT = 'Удерживайте карточку для свайпа';
interface MovieCardProps {
  item: Movie;
  isDark: boolean;
  themeColors: any;
  onPress: () => void;
  onDelete: (id: string) => void;
  onToggleLock: (id: string) => void;
  onEditProgress: (item: Movie) => void;
  onIncrement: (id: string) => void;
  onStatusChange: (id: string, currentStatus: MovieStatus) => void;
}
export const MovieCard = ({
  item,
  isDark,
  themeColors,
  onPress,
  onDelete,
  onToggleLock,
  onEditProgress,
  onIncrement,
  onStatusChange,
}: MovieCardProps) => {
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  const swipeableRef = useRef<HoldSwipeableHandle | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const isLocked = item.isLocked === true;
  const handleDeletePress = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Heavy);
    }
    onDelete(item.id);
  };
  const handleLockPress = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Medium);
    }
    onToggleLock(item.id);
    swipeableRef.current?.close();
  };
  const handleCardPress = async () => {
    if (isVibrationEnabled) {
      await Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };
  const renderLockAction = () => (
    <Pressable
      style={[globalStyles.lockAction, isLocked && globalStyles.lockedAction, localStyles.actionFill]}
      onPress={handleLockPress}
    >
      <Text style={globalStyles.lockActionText}>{isLocked ? 'Разблок.' : 'Заблок.'}</Text>
    </Pressable>
  );
  const renderDeleteAction = () => (
    <Pressable
      style={[globalStyles.deleteAction, localStyles.actionFill]}
      onPress={handleDeletePress}
    >
      <Text style={globalStyles.deleteActionText}>Удалить</Text>
    </Pressable>
  );
  return (
    <HoldSwipeable
      ref={swipeableRef}
      vibrateOnHold={isVibrationEnabled}
      onHoldChange={setIsHolding}
      onPress={handleCardPress}
      renderLeftActions={renderDeleteAction}
      renderRightActions={renderLockAction}
      disableLeftActions={isLocked}
    >
      <View
        style={[globalStyles.movieItem, localStyles.card, {
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
          backgroundColor: isDark ? '#1a1a1a' : '#fff',
          overflow: 'hidden'
        }]}
      >
        {item.poster ? (
          <Image source={{ uri: item.poster }} style={StyleSheet.absoluteFill} blurRadius={15} />
        ) : (
          <View style={item.type === 'series' ? globalStyles.gradientSeries : globalStyles.gradientMovie} />
        )}
        <View style={[globalStyles.cardContent, {
          backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.75)',
          paddingRight: 0,
          paddingTop: 0,
          paddingBottom: 0,
          flexDirection: 'row',
          alignItems: 'stretch'
        }]}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', padding: 12 }}>
            <Image source={{ uri: item.poster }} style={globalStyles.miniPoster} />
            <View style={[globalStyles.movieInfo, { marginLeft: 12 }]}>
              <Text style={[globalStyles.movieTitle, { color: themeColors.text }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={[globalStyles.movieYearText, { color: isDark ? '#aaa' : '#666' }]}>
                {item.year} год
              </Text>
              {item.type === 'series' && (
                  <SeriesProgress
                    item={item}
                    isDark={isDark}
                    onEdit={onEditProgress}
                    onIncrement={onIncrement}
                  />
                )}
              <Text style={[globalStyles.dateText, { color: isDark ? '#aaa' : '#999', marginTop: 8 }]}>
                {`Добавлено: ${new Date(item.createdAt).toLocaleDateString('ru-RU')}`}
              </Text>
            </View>
          </View>
          <View
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <MovieStatusButton
              status={item.status}
              isDark={isDark}
              isLocked={isLocked}
              onPress={() => onStatusChange(item.id, item.status)}
            />
          </View>
        </View>
        {isLocked && (
          <View style={localStyles.lockOverlay} pointerEvents="none">
            <View style={localStyles.lockBadge}>
              <Ionicons name="lock-closed" size={14} color="#000" />
            </View>
          </View>
        )}
        {isHolding && (
          <View style={localStyles.holdHint} pointerEvents="none">
            <Text style={[localStyles.holdHintText, { color: isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.55)' }]}>{SWIPE_HINT}</Text>
          </View>
        )}
      </View>
    </HoldSwipeable>
  );
};
const localStyles = StyleSheet.create({
  card: {
    marginHorizontal: 0,
    marginVertical: 0,
  },
  actionFill: {
    width: 90,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  lockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#f1c40f',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.2)',
  },
  holdHint: {
    position: 'absolute',
    bottom: 6,
    right: 12,
  },
  holdHintText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
