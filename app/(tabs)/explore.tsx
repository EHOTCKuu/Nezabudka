import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useMovieStore } from '../../src/store';
import { styles } from '../../src/styles/explore.styles';
import { Colors } from '../../src/styles/colors';
import { ThemeModal } from '../../src/components/ThemeModal/ThemeModal';
import { ErrorModal } from '../../src/components/ErrorModal/ErrorModal';
import * as Haptics from '../../src/utils/haptics';
export default function ExploreScreen() {
  const systemColorScheme = useColorScheme();
  const { movies, removeMovie, theme, setTheme, isVibrationEnabled } = useMovieStore();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const haptic = (style: Haptics.ImpactStyle) =>
    isVibrationEnabled ? Haptics.impact(style) : Promise.resolve();
  const notifyError = () =>
    isVibrationEnabled ? Haptics.notify(Haptics.NotificationFeedbackType.Error) : Promise.resolve();
  const isDark = theme === 'system' ? systemColorScheme === 'dark' : theme === 'dark';
  const themeColors = isDark ? Colors.dark : Colors.light;
  const total = movies.length;
  const watched = movies.filter(m => m.status === 'watched').length;
  const watching = movies.filter(m => m.status === 'watching').length;
  const unwatched = movies.filter(m => m.status === 'unwatched').length;
  const progress = total > 0 ? Math.round((watched / total) * 100) : 0;
  const getRankData = (count: number) => {
    if (count >= 50) return { name: 'Властелин Кино', icon: '👑' };
    if (count >= 20) return { name: 'Киноман-Эксперт', icon: '🍿' };
    if (count >= 5) return { name: 'Зритель-Любитель', icon: '🎬' };
    return { name: 'Новичок', icon: '👶' };
  };
  const rank = getRankData(watched);
  const buildListFile = () => {
    const header =
      `--- МОЙ КИНОСПИСОК (Выгрузка от ${new Date().toLocaleDateString()}) ---\n` +
      `Всего позиций: ${movies.length}\n` +
      `------------------------------------------\n\n`;
    const divider = `\n------------------------------------------\n\n`;
    const entries = movies.map((m, i) => {
      const statusText = m.status === 'watched' ? 'ПРОСМОТРЕНО [✓]' :
                         m.status === 'watching' ? 'СМОТРЮ [> ]' : 'В ОЧЕРЕДИ [  ]';
      const progressLine = m.type === 'series' ? `   Прогресс: Сезон ${m.season}, Серия ${m.episode}\n` : '';
      const linkLine = m.watchUrl?.trim()
        ? `   Где смотреть: ${m.watchUrl}\n`
        : `   Ссылка: не указана\n`;
      return (
        `${i + 1}. ${m.title.toUpperCase()} (${m.year})\n` +
        `   Статус: ${statusText}\n` +
        progressLine +
        linkLine +
        divider
      );
    });
    return header + entries.join('');
  };
  const exportToTxt = async () => {
    if (movies.length === 0) {
      await notifyError();
      setErrorVisible(true);
      return;
    }
    await haptic(Haptics.ImpactFeedbackStyle.Light);
    const fileContent = buildListFile();
    try {
      const baseDir = (FileSystem as any).cacheDirectory || (FileSystem as any).documentDirectory;
      const filePath = `${baseDir}my_movie_collection.txt`;
      await FileSystem.writeAsStringAsync(filePath, fileContent, { encoding: 'utf8' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, {
          mimeType: 'text/plain',
          dialogTitle: 'Мой список кино',
          UTI: 'public.plain-text'
        });
      } else {
        Alert.alert("Ошибка", "Обмен файлами недоступен");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Ошибка", "Не удалось сформировать файл");
    }
  };
  const handleReset = () => {
    Alert.alert(
      "Сброс данных",
      "Это безвозвратно удалит все фильмы. Вы уверены?",
      [
        { text: "Отмена", style: "cancel", onPress: () => haptic(Haptics.ImpactFeedbackStyle.Light) },
        { text: "Удалить всё", style: "destructive", onPress: async () => {
          await haptic(Haptics.ImpactFeedbackStyle.Heavy);
          movies.forEach(m => removeMovie(m.id));
        }}
      ]
    );
  };
  const handleOpenSettings = async () => {
    await haptic(Haptics.ImpactFeedbackStyle.Light);
    setSettingsVisible(true);
  };
  const stats = [
    { label: 'ВСЕГО', value: total, color: themeColors.text },
    { label: 'ГОТОВО', value: watched, color: '#2ecc71' },
    { label: 'СМОТРЮ', value: watching, color: '#f39c12' },
    { label: 'В ОЧЕРЕДИ', value: unwatched, color: '#95a5a6' },
  ];
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <Text style={[styles.pageTitle, { color: themeColors.text, marginBottom: 0 }]}>Статистика</Text>
          <TouchableOpacity onPress={handleOpenSettings} style={{ padding: 5 }}>
            <Ionicons name="settings-outline" size={24} color={themeColors.text} />
          </TouchableOpacity>
        </View>
        <View style={[
          styles.mainCard,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFF' },
          !isDark && { elevation: 3, shadowOpacity: 0.1, borderColor: '#EEE' }
        ]}>
          <Text style={[styles.cardLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : '#999' }]}>ЗАВЕРШЕНО</Text>
          <Text style={[styles.progressValue, { color: themeColors.text }]}>{progress}%</Text>
          <View style={[styles.progressBarBg, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#EEE' }]}>
            <View style={[
              styles.progressBarFill,
              {
                width: `${progress}%`,
                backgroundColor: themeColors.accent,
                shadowColor: themeColors.accent,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: isDark ? 0.5 : 0,
                shadowRadius: 5,
              }
            ]} />
          </View>
        </View>
        <View style={styles.statsGrid}>
          {stats.map((item) => (
            <View key={item.label} style={[
              styles.statBox,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFF' },
              !isDark && { elevation: 2, shadowOpacity: 0.05, borderColor: '#EEE' }
            ]}>
              <Text style={[styles.statNum, { color: item.color }]}>{item.value}</Text>
              <Text style={[styles.statLabel, { color: isDark ? 'rgba(255,255,255,0.4)' : '#AAA' }]}>{item.label}</Text>
            </View>
          ))}
        </View>
        <View style={[
          styles.rankCard,
          {
            backgroundColor: isDark ? 'rgba(10, 255, 116, 0.1)' : 'rgba(0, 122, 255, 0.05)',
            borderWidth: 1,
            borderColor: isDark ? 'rgba(10, 255, 116, 0.2)' : 'rgba(0, 122, 255, 0.1)',
          }
        ]}>
          <Text style={styles.rankIcon}>{rank.icon}</Text>
          <View>
            <Text style={[styles.rankTitle, { color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#666' }]}>ВАШ РАНГ:</Text>
            <Text style={[styles.rankName, { color: themeColors.accent }]}>{rank.name}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[
            styles.exportBtn,
            {
              borderColor: isDark ? 'rgba(10, 255, 116, 0.3)' : 'rgba(0, 122, 255, 0.3)',
              backgroundColor: isDark ? 'rgba(10, 255, 116, 0.05)' : 'rgba(0, 122, 255, 0.05)',
            }
          ]}
          onPress={exportToTxt}
        >
          <Ionicons
            name="download-outline"
            size={22}
            color={themeColors.accent}
          />
          <Text style={[styles.exportBtnText, { color: themeColors.accent }]}>
            ВЫГРУЗИТЬ СПИСОК (.TXT)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetBtnText}>Очистить базу данных</Text>
        </TouchableOpacity>
        <ThemeModal
          isVisible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
          currentTheme={theme}
          onThemeChange={(newTheme) => setTheme(newTheme)}
          themeColors={themeColors}
          isDark={isDark}
        />
      <ErrorModal
        visible={errorVisible}
        onClose={() => setErrorVisible(false)}
        message="Ваш список пуст"
        isDark={isDark}
        themeColors={themeColors}
      />
      </ScrollView>
    </SafeAreaView>
  );
}
