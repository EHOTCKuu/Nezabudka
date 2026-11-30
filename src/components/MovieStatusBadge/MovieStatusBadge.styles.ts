import { StyleSheet } from 'react-native';
export const statusBadgeStyles = StyleSheet.create({
  interactiveRow: {
    marginVertical: 12,
    width: '100%',
  },
  statusBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 2,
    gap: 12,
    width: '100%',
  },
  statusTextLarge: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});
