import { useLocalSearchParams } from 'expo-router';
import { View } from '@sos/ui/tw';
import { EmptyState, Text } from '@sos/ui';

export default function ComingSoon() {
  const { title } = useLocalSearchParams<{ title?: string }>();
  return (
    <View className="flex-1 items-center justify-center bg-surface p-6">
      <EmptyState
        icon={<Text className="text-4xl">🎼</Text>}
        title={title ? `${title} is on the way` : 'On the way'}
        description="This surface arrives in an upcoming release."
      />
    </View>
  );
}
