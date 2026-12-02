import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Movie } from '../store';

export const buildListFile = (movies: Movie[]) => {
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

export const exportListToTxt = async (movies: Movie[]) => {
  const fileContent = buildListFile(movies);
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
    Alert.alert('Ошибка', 'Обмен файлами недоступен');
  }
};
