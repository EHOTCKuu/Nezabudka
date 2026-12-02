import { Movie } from '../store';

export const BASE_URL = 'https://api.poiskkino.dev/';
export const searchCache = new Map<string, any[]>();
export const MIN_QUERY_LENGTH = 3;

export const isSeriesType = (type?: string) => {
  const value = (type || '').toLowerCase();
  return value.includes('series') || value.includes('show') || value === 'anime';
};

export const buildMovieData = (item: any, type: 'all' | 'movie' | 'series'): Movie => {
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
    genres: item.genres?.map((genre: any) => genre.name),
    duration: item.movieLength || item.seriesLength,
    season: isSeries ? 1 : undefined,
    episode: isSeries ? 1 : undefined,
  };
};
