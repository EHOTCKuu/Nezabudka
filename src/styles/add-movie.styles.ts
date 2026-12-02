import { StyleSheet, Platform, StatusBar } from 'react-native';
export const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  headerWrapper: { backgroundColor: '#000', paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 10 : 10, borderBottomWidth: 1, borderBottomColor: '#1c1c1e', paddingBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, height: 40 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  inputWrapper: { paddingHorizontal: 16 },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
    fontSize: 14,
    lineHeight: 20,
  },
  wideBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  wideBackBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
});
