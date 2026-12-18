import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import {
  DuplicateVinError,
  type Vehicle,
  type VehicleDraft,
  type VehicleField,
  type VehicleRawInput,
  type VehicleValidationKey,
  validateVehicleInput,
} from '@/domain/vehicle';

type FieldError = VehicleValidationKey | 'duplicateVin';

export interface VehicleFormProps {
  initial: Vehicle | null;
  onSubmit: (draft: VehicleDraft) => Promise<void>;
  onCancel: () => void;
}

function toRaw(initial: Vehicle | null): VehicleRawInput {
  return {
    make: initial?.make ?? '',
    model: initial?.model ?? '',
    year: initial ? String(initial.year) : '',
    nickname: initial?.nickname ?? '',
    vin: initial?.vin ?? '',
  };
}

/** Vehicle profile form. Validates locally, then delegates persistence to the caller. */
export function VehicleForm({ initial, onSubmit, onCancel }: VehicleFormProps) {
  const { t } = useTranslation();
  const [values, setValues] = useState<VehicleRawInput>(() => toRaw(initial));
  const [errors, setErrors] = useState<Partial<Record<VehicleField, FieldError>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const errorText = (key: FieldError | undefined): string | undefined => {
    if (!key) return undefined;
    return key === 'duplicateVin' ? t('validation.vinDuplicate') : t(`validation.${key}`);
  };

  const update = (field: VehicleField) => (text: string) => {
    setValues((prev) => ({ ...prev, [field]: text }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const submit = async () => {
    const result = validateVehicleInput(values, new Date().getFullYear());
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setSubmitting(true);
    setSaveFailed(false);
    try {
      await onSubmit(result.value);
    } catch (error) {
      if (error instanceof DuplicateVinError) {
        setErrors({ vin: 'duplicateVin' });
      } else {
        setSaveFailed(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.form}>
      <Field
        label={t('vehicle.make')}
        value={values.make}
        onChangeText={update('make')}
        error={errorText(errors.make)}
        autoCapitalize="words"
      />
      <Field
        label={t('vehicle.model')}
        value={values.model}
        onChangeText={update('model')}
        error={errorText(errors.model)}
        autoCapitalize="words"
      />
      <Field
        label={t('vehicle.year')}
        value={values.year}
        onChangeText={update('year')}
        error={errorText(errors.year)}
        keyboardType="number-pad"
        maxLength={4}
      />
      <Field
        label={t('vehicle.nickname')}
        hint={t('vehicle.nicknameHint')}
        value={values.nickname}
        onChangeText={update('nickname')}
        error={errorText(errors.nickname)}
      />
      <Field
        label={t('vehicle.vin')}
        hint={t('vehicle.vinHint')}
        value={values.vin}
        onChangeText={update('vin')}
        error={errorText(errors.vin)}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={24}
      />

      {saveFailed ? (
        <AppText variant="caption" style={styles.error} accessibilityRole="alert">
          {t('common.saveError')}
        </AppText>
      ) : null}

      <View style={styles.actions}>
        <Button label={t('common.save')} onPress={submit} disabled={submitting} />
        <Button label={t('common.cancel')} variant="secondary" onPress={onCancel} />
      </View>
    </View>
  );
}

interface FieldProps extends Omit<React.ComponentProps<typeof TextInput>, 'style'> {
  label: string;
  hint?: string;
  error?: string;
}

function Field({ label, hint, error, ...inputProps }: FieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="caption" tone="secondary" weight="medium">
        {label}
      </AppText>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={colors.textTertiary}
        style={[styles.input, error ? styles.inputError : undefined]}
      />
      {error ? (
        <AppText variant="caption" style={styles.error} accessibilityRole="alert">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="tertiary">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  field: { gap: spacing.xs },
  input: {
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.bodyLarge,
  },
  inputError: { borderColor: colors.statusError },
  error: { color: colors.statusError },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
