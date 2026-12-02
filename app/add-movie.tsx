import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View, FlatList, Text, TouchableOpacity,
  ActivityIndicator, Keyboard, useColorScheme
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMovieStore } from '../src/store';
import { s } from '../src/styles/add-movie.styles';
import { Colors } from '../src/styles/colors';
import { ThemeModal } from '../src/components/ThemeModal/ThemeModal';
import { SegmentedFilter } from '../src/components/SegmentedFilter/SegmentedFilter';
import { DropdownSelector } from '../src/components/DropdownSelector/DropdownSelector';
import { SearchBar } from '../src/components/SearchBar/SearchBar';
import { SearchResultItem } from '../src/components/SearchResultItem/SearchResultItem';
import { ApiKeyInput } from '../src/components/ApiKeyInput/ApiKeyInput';
import { useHaptics } from '../src/components/VibrationToggle/useHaptics';
import {
  BASE_URL, searchCache, MIN_QUERY_LENGTH, isSeriesType, buildMovieData
} from '../src/api/movieSearch';

export default function AddMovieScreen() {
  const router = useRouter();
  const systemColorScheme = useColorScheme();
  const { movies, addMovie, apiKey, setApiKey, theme, setTheme } = useMovieStore();
  const isVibrationEnabled = useMovieStore((state) => state.isVibrationEnabled);
  const { triggerLight } = useHaptics(isVibrationEnabled);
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
  const currentMode = theme === 'system' ? (systemColorScheme || 'dark') : theme;
  const isDark = currentMode === 'dark';
  const themeColors = isDark ? Colors.dark : Colors.light;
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
  const handleAddResult = (item: any) => {
    addMovie(buildMovieData(item, type));
  };
  const performSearch = async (text: string) => {
    const queryKey = text.trim().toLowerCase();
    if (queryKey.length < MIN_QUERY_LENGTH) return;
    if (searchCache.has(queryKey)) {
      setRawResults(searchCache.get(queryKey) || []);
      setHasSearched(true);
      setError(null);
      Keyboard.dismiss();
      return;
    }
    const trimmedApiKey = apiKey.trim();
    if (!trimmedApiKey) {
      setError('Введите код доступа к API Кинопоиска');
      return;
    }
    abortController.current?.abort();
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
        headers: { 'Accept': 'application/json', 'X-API-KEY': trimmedApiKey },
      });
      if (!response.ok) throw new Error('Ошибка API');
      const data = await response.json();
      const docs = data.docs || [];
      searchCache.set(queryKey, docs);
      setRawResults(docs);
    } catch (e: any) {
      if (e.name !== 'AbortError') setError('Сетевая ошибка');
    } finally {
      setLoading(false);
    }
  };
  const performSearchRef = useRef(performSearch);
  useEffect(() => {
    performSearchRef.current = performSearch;
  });
  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) return;
    if (searchMode !== 'auto') return;
    const timer = setTimeout(() => performSearchRef.current(query), 1000);
    return () => clearTimeout(timer);
  }, [query, searchMode]);
  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (text.trim().length < MIN_QUERY_LENGTH) {
      setRawResults([]);
      setHasSearched(false);
    }
  };
  const displayResults = useMemo(() => {
    const genre = selectedGenre.toLowerCase();
    const country = selectedCountry.toLowerCase();
    return rawResults.filter((item: any) => {
      if (type !== 'all') {
        const matchesType = type === 'series' ? isSeriesType(item.type) : !isSeriesType(item.type);
        if (!matchesType) return false;
      }
      if (genre && !item.genres?.some((g: any) => g.name?.toLowerCase() === genre)) return false;
      if (country && !item.countries?.some((c: any) => c.name?.toLowerCase() === country)) return false;
      return true;
    });
  }, [rawResults, type, selectedGenre, selectedCountry]);
  return (
    <View style={[s.container, { backgroundColor: themeColors.background }]}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={[s.headerWrapper, { backgroundColor: themeColors.background, borderBottomColor: themeColors.border }]}>
          <View style={[s.header, { marginBottom: 15 }]}>
            <TouchableOpacity
              onPress={handleBack}
              activeOpacity={0.7}
              style={[s.wideBackBtn, { backgroundColor: themeColors.accent, shadowColor: themeColors.accent }]}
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
              onSelect={setType}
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
              onSelect={setSearchMode}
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
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15, paddingHorizontal: 15, marginTop: 15 }}>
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
            <ApiKeyInput value={apiKey} onChangeText={setApiKey} isDark={isDark} />
          </View>
        </View>
        {loading && <ActivityIndicator style={{marginTop: 20}} color="#007AFF" />}
        {error && <Text style={s.errorText}>{error}</Text>}
        <FlatList
          data={displayResults}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <SearchResultItem
              item={item}
              isDark={isDark}
              themeColors={themeColors}
              isExist={movies.some(m => m.id === item.id.toString())}
              onPress={handleResultPress}
              onAdd={handleAddResult}
            />
          )}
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
