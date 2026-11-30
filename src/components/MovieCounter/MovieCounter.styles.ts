import { StyleSheet } from 'react-native';
export const getCounterStyles = (isDark: boolean) => {
  return StyleSheet.create({
    container: {
      alignSelf: 'center',
      width: '92%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderRadius: 25,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#fff',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#e5e5ea',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
      marginVertical: 15,
    },
    indicatorItem: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
    },
    circle: {
      width: 18,
      height: 18,
      borderRadius: 9,
    },
    number: {
      fontSize: 16,
      fontWeight: '800',
    },
    separator: {
      width: 1,
      height: 25,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#e5e5ea',
    }
  });
};
