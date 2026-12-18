import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { colors, typography } from '@/theme/tokens';

/** Five primary destinations, in product order. */
export default function TabsLayout() {
  const { t } = useTranslation();

  const screens = [
    { name: 'index', title: t('tabs.home'), icon: 'home-outline' },
    { name: 'diagnostics', title: t('tabs.diagnostics'), icon: 'pulse-outline' },
    { name: 'live-data', title: t('tabs.liveData'), icon: 'speedometer-outline' },
    { name: 'garage', title: t('tabs.garage'), icon: 'car-sport-outline' },
    { name: 'more', title: t('tabs.more'), icon: 'ellipsis-horizontal' },
  ] as const;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: typography.size.caption,
          fontWeight: typography.weight.medium,
        },
      }}
    >
      {screens.map((screen) => (
        <Tabs.Screen
          key={screen.name}
          name={screen.name}
          options={{
            title: screen.title,
            tabBarAccessibilityLabel: screen.title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name={screen.icon}
                color={typeof color === 'string' ? color : colors.textTertiary}
                size={size}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
