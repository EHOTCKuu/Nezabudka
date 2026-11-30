import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  TextInput,
  Alert,
  Modal,
  useColorScheme
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMovieStore, Movie, MovieStatus } from '../../src/store';
import { s } from '../../src/styles/movie-details.styles';
import { Colors } from '../../src/styles/colors';
import * as Linking from 'expo-linking';
import * as Clipboard from 'expo-clipboard';
import { MovieStatusBadge } from '../../src/components/MovieStatusBadge/MovieStatusBadge';
import { ProgressModal } from '../../src/components/ProgressModal/ProgressModal';
import { ThemeModal } from '../../src/components/ThemeModal/ThemeModal';
import { ReviewModal } from '../../src/components/ReviewModal/ReviewModal';
import { SuccessModal } from '../../src/components/SuccessModal/SuccessModal';
import { DeleteModal } from '../../src/components/DeleteModal/DeleteModal';
import { useHaptics } from '../../src/components/VibrationToggle/useHaptics';
export default function MovieDetailsScreen() {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [previewStatus, setPreviewStatus] = useState<MovieStatus>('unwatched');
  const [previewSeason, setPreviewSeason] = useState(1);
  const [previewEpisode, setPreviewEpisode] = useState(1);
  const [isDeleting, setIsDeleting] = useState(false);
  const { id, previewData } = useLocalSearchParams();
  const router = useRouter();
  const systemColorScheme = useColorScheme();
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const { movies, addMovie, updateStatus, updateProgress, theme, updateWatchUrl, setTheme, removeMovie, updateUserReview, isVibrationEnabled } = useMovieStore();
  const { triggerLight, triggerMedium, triggerHeavy, triggerSuccess } = useHaptics(isVibrationEnabled);
  const [urlModalVisible, setUrlModalVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [tempUrl, setTempUrl] = useState('');
  const storedMovie = movies.find((m) => m.id === id);
  const previewMovie = useMemo(() => {
    if (previewData) {
      try {
        return JSON.parse(previewData as string) as Movie;
      } catch {
        return null;
      }
    }
    return null;
  }, [previewData]);
  const movie = storedMovie || previewMovie;
  const [syncedMovieId, setSyncedMovieId] = useState<string | undefined>(undefined);
  if (movie && movie.id !== syncedMovieId) {
    setSyncedMovieId(movie.id);
    setPreviewStatus(movie.status || 'unwatched');
    setPreviewSeason(movie.season || 1);
    setPreviewEpisode(movie.episode || 1);
    setTempUrl(movie.watchUrl || '');
  }
  if (!movie) return null;
  const isPreview = !storedMovie;
  const isLocked = storedMovie?.isLocked === true;
  const handleConfirmDelete = async () => {
    if (isLocked) {
      setIsDeleting(false);
      return;
    }
    await triggerHeavy();
    removeMovie(movie.id);
    setIsDeleting(false);
    router.replace('/(tabs)');
  };
  const handleBack = async () => {
    await triggerLight();
    router.back();
  };
  const handleOpenSettings = async () => {
    await triggerLight();
    setSettingsVisible(true);
  };
  const handleOpenLink = async () => {
    await triggerLight();
    if (movie.watchUrl) {
      Linking.openURL(movie.watchUrl).catch(() => Alert.alert("Ошибка", "Некорректная ссылка"));
    }
  };
  const handleCopy = async () => {
    await triggerLight();
    await Clipboard.setStringAsync(movie.watchUrl || '');
    Alert.alert("Скопировано", "Ссылка сохранена в буфер обмена");
  };
  const handleSaveUrl = async () => {
    if (!isLocked) {
      await triggerMedium();
      updateWatchUrl(movie.id, tempUrl);
    } else {
      await triggerLight();
    }
    setUrlModalVisible(false);
  };
  const handleOpenUrlModal = async () => {
    await triggerLight();
    setTempUrl(movie.watchUrl || '');
    setUrlModalVisible(true);
  };
  const handleCloseUrlModal = async () => {
    await triggerLight();
    setUrlModalVisible(false);
  };
  const handleOpenReview = async () => {
    await triggerLight();
    setReviewModalVisible(true);
  };
  const handleDeletePress = async () => {
    await triggerHeavy();
    setIsDeleting(true);
  };
  const currentMode = theme === 'system' ? (systemColorScheme || 'dark') : theme;
  const isDark = currentMode === 'dark';
  const themeColors = isDark ? Colors.dark : Colors.light;
  const handleStatusChange = async () => {
    if (isLocked) return;
    const nextStatus: MovieStatus =
      previewStatus === 'unwatched' ? 'watching' :
      previewStatus === 'watching' ? 'watched' : 'unwatched';
    if (nextStatus === 'watched') {
      await triggerSuccess();
    } else {
      await triggerMedium();
    }
    if (isPreview) {
      setPreviewStatus(nextStatus);
    } else if (storedMovie) {
      updateStatus(storedMovie.id, nextStatus);
      setPreviewStatus(nextStatus);
    }
  };
  const openEdit = async () => {
    await triggerLight();
    setIsModalVisible(true);
  };
  const handleAddAction = async () => {
    if (isPreview && movie) {
      await triggerSuccess();
      const movieToSave: Movie = {
        ...movie,
        status: previewStatus,
        season: previewSeason,
        episode: previewEpisode,
      };
      addMovie(movieToSave);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        router.replace('/(tabs)');
      }, 1500);
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: themeColors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Image
        source={{ uri: movie.poster || 'https://placeholder.com' }}
        style={StyleSheet.absoluteFill}
        blurRadius={Platform.OS === 'ios' ? 30 : 15}
      />
      <View style={[
        StyleSheet.absoluteFill,
        { backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.5)' }
      ]} />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={[s.backBtn, !isDark && { backgroundColor: 'rgba(0,0,0,0.1)' }]}
          >
            <Ionicons name="arrow-back" size={24} color={isDark ? "#FFF" : "#000"} />
          </TouchableOpacity>
          <View style={{ width: 10 }} />
          <Text style={[s.headerTitle, { color: themeColors.text }]} numberOfLines={1}>
            {movie.title}
          </Text>
          <View style={{ width: 40 }} />
          <TouchableOpacity onPress={handleOpenSettings} style={{ padding: 5 }}>
            <Ionicons name="settings-outline" size={24} color={themeColors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <View style={s.posterShadow}>
            <Image source={{ uri: movie.poster }} style={s.bigPoster} />
          </View>
          <View style={[
            s.infoSection,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)' }
          ]}>
            <Text style={[s.title, { color: themeColors.text }]}>{movie.title}</Text>
            <Text style={[s.year, { color: isDark ? 'rgba(255,255,255,0.6)' : '#666' }]}>
              {movie.year} • {movie.country || 'Страна не указана'}
            </Text>
            <Text style={[s.subInfo, { color: isDark ? 'rgba(255,255,255,0.7)' : '#555' }]}>
              {movie.genres?.join(' • ')}
            </Text>
            <TouchableOpacity
              style={[s.urlMainButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f2f2f7', opacity: isLocked ? 0.5 : 1 }]}
              onPress={handleOpenUrlModal}
              disabled={isLocked}
            >
              <Ionicons
                name="link"
                size={20}
                color={themeColors.accent}
              />
              <Text
                style={[s.urlMainText, { color: themeColors.text }]}
                numberOfLines={1}
              >
                {movie.watchUrl ? movie.watchUrl : "ДОБАВИТЬ ССЫЛКУ"}
              </Text>
            </TouchableOpacity>
            {!isPreview && (
              <View style={{ marginTop: 15 }}>
                <TouchableOpacity
                  style={[s.urlMainButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f2f2f7', opacity: isLocked ? 0.5 : 1 }]}
                  onPress={handleOpenReview}
                  disabled={isLocked}
                >
                  <Ionicons name="star" size={20} color="#f1c40f" />
                  <Text style={[s.urlMainText, { color: themeColors.text }]}>
                    {movie.userNotes || movie.userRating ? "УПРАВЛЯТЬ ОТЗЫВОМ" : "ДОБАВИТЬ ОТЗЫВ"}
                  </Text>
                </TouchableOpacity>
                {(movie.userNotes || movie.userRating) ? (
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
                      {movie.userRating !== undefined && movie.userRating > 0 ? (
                        <View style={{ flexDirection: 'row', gap: 2 }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Ionicons
                              key={star}
                              name="star"
                              size={16}
                              color={star <= movie.userRating! ? '#f1c40f' : (isDark ? '#333' : '#e5e5ea')}
                            />
                          ))}
                        </View>
                      ) : null}
                    </View>
                    {movie.userNotes ? (
                      <Text style={{
                        color: themeColors.text,
                        fontSize: 14,
                        lineHeight: 22,
                        fontStyle: 'italic'
                      }}>
                        «{movie.userNotes}»
                      </Text>
                    ) : (
                      <Text style={{ color: isDark ? 'rgba(255,255,255,0.4)' : '#999', fontSize: 14, fontStyle: 'italic' }}>
                        Оценка поставлена, но текст заметки не добавлен.
                      </Text>
                    )}
                  </View>
                ) : null}
              </View>
            )}
            <View style={s.rowStats}>
              <View style={s.statItem}>
                <Text style={[s.statLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : '#999' }]}>КП</Text>
                <Text style={[s.statValue, { color: themeColors.text }]}>{movie.ratingKP?.toFixed(1) || '—'}</Text>
              </View>
              <View style={s.statItem}>
                <Text style={[s.statLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : '#999' }]}>IMDb</Text>
                <Text style={[s.statValue, { color: themeColors.text }]}>{movie.ratingIMDb?.toFixed(1) || '—'}</Text>
              </View>
              {movie.type === 'movie' && movie.duration && (
                <View style={s.statItem}>
                  <Text style={[s.statLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : '#999' }]}>ВРЕМЯ</Text>
                  <Text style={[s.statValue, { color: themeColors.text }]}>{movie.duration}м</Text>
                </View>
              )}
            </View>
              <MovieStatusBadge
                status={previewStatus}
                onPress={handleStatusChange}
                isDark={isDark}
                isLocked={isLocked}
              />
                        {movie.type === 'series' && (
              <TouchableOpacity
                style={[
                  s.seriesEditBox,
                  !isDark && { backgroundColor: '#f2f2f7', borderColor: '#ccc' },
                  isLocked && { opacity: 0.5 }
                ]}
                onPress={openEdit}
                disabled={isLocked}
              >
                <View>
                  <Text style={[s.seriesLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : '#999' }]}>ПРОГРЕСС:</Text>
                  <Text style={[s.seriesValue, { color: themeColors.text }]}>
                    Сезон {previewSeason}, Серия {previewEpisode}
                  </Text>
                </View>
                <Ionicons name={isLocked ? 'lock-closed-outline' : 'create-outline'} size={24} color={themeColors.accent} />
              </TouchableOpacity>
            )}
            {movie.description && (
              <View style={s.descriptionSection}>
                <Text style={[s.descriptionTitle, { color: themeColors.text }]}>О чем фильм</Text>
                <Text style={[s.descriptionText, { color: isDark ? 'rgba(255,255,255,0.8)' : '#333' }]}>
                  {movie.description}
                </Text>
              </View>
            )}
          </View>
          {!isPreview && <View style={s.divider} />}
          {!isPreview && isLocked && (
            <View style={{ paddingVertical: 15, width: '100%', alignItems: 'center' }}>
              <Text style={{ color: '#f1c40f', fontWeight: 'bold', fontSize: 16 }}>
                Карточка заблокирована
              </Text>
            </View>
          )}
              {!isPreview && !isLocked && (
                <>
                  <TouchableOpacity
                    style={{ paddingVertical: 15, width: '100%', alignItems: 'center' }}
                    onPress={handleDeletePress}
                  >
                    <Text style={{ color: '#ff4757', fontWeight: 'bold', fontSize: 16 }}>
                      Удалить из списка
                    </Text>
                  </TouchableOpacity>
                  <DeleteModal
                    movieId={isDeleting ? movie.id : null}
                    onClose={() => setIsDeleting(false)}
                    onConfirm={handleConfirmDelete}
                    isDark={isDark}
                    themeColors={themeColors}
                  />
                </>
              )}
        </ScrollView>
        {isPreview && (
          <View style={[s.bottomActions, { backgroundColor: isDark ? 'rgba(15,15,15,0.9)' : 'rgba(255,255,255,0.9)' }]}>
            {storedMovie ? (
               <View style={[s.addButton, { backgroundColor: 'rgba(128,128,128,0.2)' }]} pointerEvents="none">
                 <Text style={[s.addButtonText, { color: '#888' }]}>УЖЕ В ВАШЕМ СПИСКЕ</Text>
               </View>
            ) : (
              <TouchableOpacity style={s.addButton} onPress={handleAddAction}>
                <Text style={s.addButtonText}>ДОБАВИТЬ В МОЙ СПИСОК</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        <ReviewModal
          isVisible={reviewModalVisible}
          onClose={() => setReviewModalVisible(false)}
          onSave={(updatedRating, updatedNotes) => {
            if (!isLocked) {
              updateUserReview(movie.id, updatedRating, updatedNotes);
            }
            setReviewModalVisible(false);
          }}
          initialRating={movie.userRating || 0}
          initialNotes={movie.userNotes || ''}
          isDark={isDark}
        />
        <ThemeModal
          isVisible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
          currentTheme={theme}
          onThemeChange={(newTheme) => setTheme(newTheme)}
          themeColors={themeColors}
          isDark={isDark}
        />
        {isModalVisible && movie && (
          <ProgressModal
            isVisible={isModalVisible}
            onClose={() => setIsModalVisible(false)}
            onSave={(movieId, updatedSeason, updatedEpisode) => {
              if (isPreview) {
                setPreviewSeason(updatedSeason);
                setPreviewEpisode(updatedEpisode);
              } else if (storedMovie && !isLocked) {
                updateProgress(movieId, updatedSeason, updatedEpisode);
                setPreviewSeason(updatedSeason);
                setPreviewEpisode(updatedEpisode);
              }
            }}
            movieId={movie.id}
            initialSeason={previewSeason}
            initialEpisode={previewEpisode}
            themeColors={{ text: themeColors.text }}
            isDark={isDark}
          />
        )}
        <Modal
          visible={urlModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setUrlModalVisible(false)}
        >
          <View style={s.modalOverlay}>
            <View style={[s.modalContent, { backgroundColor: isDark ? '#1c1c1e' : '#fff' }]}>
              <Text style={[s.modalTitle, { color: themeColors.text, textAlign: 'center' }]}>
                Ссылка на просмотр
              </Text>
              <TextInput
                style={[
                  s.modalInputFull,
                  {
                    backgroundColor: isDark ? '#2c2c2e' : '#f2f2f7',
                    color: themeColors.text,
                    textAlign: 'center',
                    fontSize: 15,
                    height: 50,
                    marginBottom: 20,
                    width: '100%',
                    paddingHorizontal: 15,
                  }
                ]}
                value={tempUrl}
                onChangeText={setTempUrl}
                placeholder="https://example.com"
                placeholderTextColor="#666"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              {(movie?.watchUrl || tempUrl) ? (
                <View style={s.linkActionRow}>
                  <TouchableOpacity
                    style={[s.linkActionBtn, { backgroundColor: '#5856D6' }]}
                    onPress={handleOpenLink}
                  >
                    <Ionicons name="earth" size={18} color="#fff" />
                    <Text style={s.linkActionText}>Перейти</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.linkActionBtn, { backgroundColor: '#34c759' }]}
                    onPress={handleCopy}
                  >
                    <Ionicons name="copy" size={18} color="#fff" />
                    <Text style={s.linkActionText}>Копировать</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
              <View style={[s.modalButtons, { marginTop: 20, justifyContent: 'center' }]}>
                <TouchableOpacity
                  onPress={handleCloseUrlModal}
                  style={[s.modalBtn, { flex: 1 }]}
                >
                  <Text style={{ color: '#fff', textAlign: 'center' }}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSaveUrl}
                  style={[s.modalBtn, { backgroundColor: '#007AFF', flex: 1 }]}
                >
                  <Text style={{ color: '#fff', fontWeight: 'bold', textAlign: 'center' }}>Сохранить</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        <SuccessModal
          visible={showSuccess}
          onClose={() => setShowSuccess(false)}
          title={movie?.title || ''}
          isDark={isDark}
          themeColors={themeColors}
        />
      </SafeAreaView>
    </View>
  );
}
