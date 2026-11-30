import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { useMovieStore } from '../../src/store';
import { Colors } from '../../src/styles/colors';
import { tabStyles } from '../../src/styles/tab-bar.styles';
export default function TabLayout() {
  const systemColorScheme = useColorScheme();
  const { theme } = useMovieStore();
  const isDark = theme === 'system' ? systemColorScheme === 'dark' : theme === 'dark';
  const themeColors = isDark ? Colors.dark : Colors.light;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: themeColors.accent,
        tabBarInactiveTintColor: isDark ? '#555' : '#999',
        tabBarStyle: [
          tabStyles.tabBar,
          {
            backgroundColor: themeColors.tabBar,
            borderTopColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
          }
        ],
        tabBarLabelStyle: tabStyles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Мой список',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "film" : "film-outline"} size={24} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Статистика',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "stats-chart" : "stats-chart-outline"} size={24} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
