import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import { colors, spacing } from '@/theme/tokens';

const LANGUAGE_NAMES: Record<(typeof SUPPORTED_LANGUAGES)[number], string> = {
  ru: 'Русский',
  uk: 'Українська',
  en: 'English',
};

export function MoreScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const currentLanguage = (SUPPORTED_LANGUAGES as readonly string[]).includes(i18n.language)
    ? LANGUAGE_NAMES[i18n.language as keyof typeof LANGUAGE_NAMES]
    : i18n.language;

  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('more.title')}
      </AppText>
      <Surface style={styles.list}>
        <Row label={t('more.language')} value={currentLanguage} />
        <Row label={t('more.version')} value={Constants.expoConfig?.version ?? '—'} />
        {__DEV__ ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('more.simulator')}
            onPress={() => router.push('/simulator')}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <AppText weight="medium" tone="accent">
              {t('more.simulator')}
            </AppText>
          </Pressable>
        ) : null}
      </Surface>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row} accessibilityLabel={`${label}: ${value}`}>
      <AppText tone="secondary">{label}</AppText>
      <AppText weight="medium">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 0, gap: 0 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.glass },
});
