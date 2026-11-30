import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  View, FlatList, Text, TouchableOpacity,
  Image, ActivityIndicator, Keyboard, StyleSheet, useColorScheme
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMovieStore, Movie } from '../src/store';
import { s } from '../src/styles/add-movie.styles';
import { styles as mainStyles } from '../src/styles/styles';
import { Colors } from '../src/styles/colors';
import { ThemeModal } from '../src/components/ThemeModal/ThemeModal';
import { SegmentedFilter } from '../src/components/SegmentedFilter/SegmentedFilter';
import { DropdownSelector } from '../src/components/DropdownSelector/DropdownSelector';
import { SearchBar } from '../src/components/SearchBar/SearchBar';
import { AddMovieButton } from '../src/components/AddMovieButton/AddMovieButton';
import { useHaptics } from '../src/components/VibrationToggle/useHaptics';
const API_KEY = '31G33ZE-HJ74C2S-GCB9SME-QMZCXZ0';
const BASE_URL = 'https://api.poiskkino.dev/';
const searchCache = new Map<string, any[]>();
const isSeriesType = (type?: string) => {
  const t = (type || '').toLowerCase();
  return t.includes('series') || t.includes('show') || t === 'anime';
};
const buildMovieData = (item: any, type: 'all' | 'movie' | 'series'): Movie => {
  const isSeries = type === 'series' || isSeriesType(item.type);
  return {
    id: item.id.toString(),
    title: item.name || item.alternativeName,
    year: item.year,
    type: isSeries ? 'series' : 'movie',
    status: 'unwatched',
    poster: item.poster?.previewUrl,
    createdAt: Date.now(),
    description: item.description,
    ratingKP: item.rating?.kp,
    ratingIMDb: item.rating?.imdb,
    country: item.countries?.[0]?.name || '—',
    genres: item.genres?.map((g: any) => g.name),
    duration: item.movieLength || item.seriesLength,
    season: isSeries ? 1 : undefined,
    episode: isSeries ? 1 : undefined,
  };
};
export default function AddMovieScreen() {
  const router = useRouter();
  const systemColorScheme = useColorScheme();
  const { movies, addMovie, apiLimits, consumeToken, theme, setTheme } = useMovieStore();
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  const { triggerLight } = useHaptics(isVibrationEnabled);
  const handleBack = async () => {
    await triggerLight();
    router.back();
  };
  const handleOpenSettings = async () => {
    await triggerLight();
    setSettingsVisible(true);
  };
  const handleResultPress = async (item: any) => {
    await triggerLight();
    const movieData = buildMovieData(item, type);
    router.push({ pathname: "/movie/[id]", params: { id: movieData.id, previewData: JSON.stringify(movieData) } } as any);
  };
  const currentMode = theme === 'system' ? (systemColorScheme || 'dark') : theme;
  const isDark = currentMode === 'dark';
  const themeColors = isDark ? Colors.dark : Colors.light;
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | 'movie' | 'series'>('all');
  const [searchMode, setSearchMode] = useState<'auto' | 'manual'>('manual');
  const [rawResults, setRawResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const abortController = useRef<AbortController | null>(null);
  const checkAndGetTokens = useCallback(() => {
    const now = new Date();
    const mskDateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(now);
    const { apiLimits: limits, resetTokens: reset } = useMovieStore.getState();
    if (mskDateStr !== limits.lastResetDate.split('T')[0]) {
      reset();
      return 200;
    }
    return limits.remaining;
  }, []);
  const performSearch = useCallback(async (text: string) => {
    const queryKey = text.trim().toLowerCase();
    if (queryKey.length < 3) return;
    if (searchCache.has(queryKey)) {
      setRawResults(searchCache.get(queryKey) || []);
      setHasSearched(true);
      setError(null);
      Keyboard.dismiss();
      return;
    }
    const remaining = checkAndGetTokens();
    if (remaining <= 0) {
      setError('Лимит запросов исчерпан');
      return;
    }
    if (abortController.current) abortController.current.abort();
    abortController.current = new AbortController();
    setLoading(true);
    setError(null);
    setHasSearched(true);
    Keyboard.dismiss();
    try {
      const url = `${BASE_URL}v1.4/movie/search?query=${encodeURIComponent(text)}&limit=200`;
      const response = await fetch(url, {
        method: 'GET',
        signal: abortController.current.signal,
        headers: { 'Accept': 'application/json', 'X-API-KEY': API_KEY },
      });
      if (!response.ok) throw new Error('Ошибка API');
      const data = await response.json();
      const docs = data.docs || [];
      searchCache.set(queryKey, docs);
      setRawResults(docs);
      consumeToken();
    } catch (e: any) {
      if (e.name !== 'AbortError') setError('Сетевая ошибка');
    } finally {
      setLoading(false);
    }
  }, [checkAndGetTokens, consumeToken]);
  useEffect(() => {
    if (query.trim().length < 3) return;
    if (searchMode === 'auto') {
      const timer = setTimeout(() => performSearch(query), 1000);
      return () => clearTimeout(timer);
    }
  }, [query, searchMode, performSearch]);
  useEffect(() => {
    checkAndGetTokens();
  }, [checkAndGetTokens]);
  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (text.trim().length < 3) {
      setRawResults([]);
      setHasSearched(false);
    }
  };
  const displayResults = useMemo(() => {
    return rawResults.filter((item: any) => {
      if (type !== 'all') {
        const matchesType = type === 'series' ? isSeriesType(item.type) : !isSeriesType(item.type);
        if (!matchesType) return false;
      }
      if (selectedGenre !== '') {
        const hasGenre = item.genres?.some((g: any) => g.name?.toLowerCase() === selectedGenre.toLowerCase());
        if (!hasGenre) return false;
      }
      if (selectedCountry !== '') {
        const hasCountry = item.countries?.some((c: any) => c.name?.toLowerCase() === selectedCountry.toLowerCase());
        if (!hasCountry) return false;
      }
      return true;
    });
  }, [rawResults, type, selectedGenre, selectedCountry]);
  return (
    <View style={[s.container, { backgroundColor: themeColors.background }]}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={[s.headerWrapper, { backgroundColor: themeColors.background, borderBottomColor: themeColors.border }]}>
          <View style={[s.header, { marginBottom: 15 }]} >
            <TouchableOpacity
              onPress={handleBack}
              activeOpacity={0.7}
              style={[
                s.wideBackBtn,
                {
                  backgroundColor: themeColors.accent,
                  shadowColor: themeColors.accent,
                }
              ]}
            >
              <Ionicons
                name="arrow-back"
                size={18}
                color={isDark ? '#000' : '#fff'}
                style={{ marginRight: 4 }}
              />
              <Text style={[s.wideBackBtnText, { color: isDark ? '#000' : '#fff' }]}>
                Назад
              </Text>
            </TouchableOpacity>
            <Text style={[s.headerTitle, { color: themeColors.text }]}>Поиск кино</Text>
            <View style={{ width: 50 }} />
            <TouchableOpacity onPress={handleOpenSettings} style={{ padding: 5 }}>
              <Ionicons name="settings-outline" size={24} color={themeColors.text} />
            </TouchableOpacity>
            </View>
          <View style={{ marginBottom: 10 }}>
            <SegmentedFilter
              options={[
                { value: 'all', label: 'Все' },
                { value: 'movie', label: 'Фильмы' },
                { value: 'series', label: 'Сериалы' },
              ]}
              selectedValue={type}
              onSelect={(val) => setType(val)}
              isDark={isDark}
            />
          </View>
          <View style={{ marginBottom: 15 }}>
            <SegmentedFilter
              options={[
                { value: 'manual', label: 'По кнопке' },
                { value: 'auto', label: 'Авто' },
              ]}
              selectedValue={searchMode}
              onSelect={(val) => setSearchMode(val)}
              isDark={isDark}
            />
          </View>
          <View style={s.inputWrapper}>
              <SearchBar
                value={query}
                onChangeText={handleQueryChange}
                onSubmit={() => performSearch(query)}
                isDark={isDark}
              />
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15, paddingHorizontal: 15, marginTop: 15, }}>
                <DropdownSelector
                  type="genre"
                  selectedValue={selectedGenre}
                  onSelect={setSelectedGenre}
                  isDark={isDark}
                />
                <DropdownSelector
                  type="country"
                  selectedValue={selectedCountry}
                  onSelect={setSelectedCountry}
                  isDark={isDark}
                />
              </View>
            <View style={s.limitContainer}>
              <Text style={[s.limitText, { color: isDark ? '#444' : '#8E8E93' }]}>
                Лимит запросов на поиск в бесплатной версии: <Text style={{fontWeight: 'bold', color: themeColors.accent}}>{apiLimits.remaining}</Text> <Text style={{color: isDark ? '#FFF' : '#000'}}>/ 200</Text>
              </Text>
              <View style={[s.limitBarBg, { backgroundColor: isDark ? '#1c1c1e' : '#E5E5EA' }]}>
                <View style={[
                  s.limitBarFill,
                  {
                    width: `${(apiLimits.remaining / 200) * 100}%`,
                    backgroundColor: themeColors.accent,
                    shadowColor: themeColors.accent,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: isDark ? 0.4 : 0,
                    shadowRadius: 4,
                  }
                ]} />
              </View>
            </View>
          </View>
        </View>
        {loading && <ActivityIndicator style={{marginTop: 20}} color="#007AFF" />}
        {error && <Text style={s.errorText}>{error}</Text>}
        <FlatList
          data={displayResults}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => {
            const isExist = movies.some(m => m.id === item.id.toString());
            const movieTitle = item.name || item.alternativeName;
            return (
              <TouchableOpacity
                style={[mainStyles.movieItem, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
                onPress={() => handleResultPress(item)}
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
                    onPress={() => addMovie(buildMovieData(item, type))}
                  />
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={() => {
            if (loading || !hasSearched) return null;
            return <Text style={s.errorText}>Ничего не нашли</Text>;
          }}
        />
        <ThemeModal
          isVisible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
          currentTheme={theme}
          onThemeChange={(newTheme) => setTheme(newTheme)}
          themeColors={themeColors}
          isDark={isDark}
        />
      </SafeAreaView>
    </View>
  );
}
