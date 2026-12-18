import { useLocalSearchParams } from 'expo-router';

import { VehicleFormScreen } from '@/features/garage/VehicleFormScreen';

export default function VehicleRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VehicleFormScreen id={id} />;
}
