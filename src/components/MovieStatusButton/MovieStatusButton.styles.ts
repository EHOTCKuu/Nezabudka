import { StyleSheet } from 'react-native';
export const statusButtonStyles = StyleSheet.create({
  statusBadge: {
    width: 75,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
    transform: [{ rotate: '-90deg' }],
    width: 140,
    textAlign: 'center',
    position: 'absolute',
  },
});
