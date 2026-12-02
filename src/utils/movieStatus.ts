import { MovieStatus } from '../store';

export const getNextStatus = (current: MovieStatus): MovieStatus => {
  if (current === 'unwatched') return 'watching';
  if (current === 'watching') return 'watched';
  return 'unwatched';
};
