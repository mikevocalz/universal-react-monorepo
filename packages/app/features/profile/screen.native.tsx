import { ScrollView } from '@sos/ui/tw';
import { Container, ProfileHeader } from '@sos/ui';

// Native fork — real session data lands in PROMPT-6.
export function ProfileScreen() {
  return (
    <ScrollView className="flex-1 bg-surface">
      <Container width="detail">
        <ProfileHeader
          name="Member"
          voicePart="alto"
          stats={[
            { label: 'Years', value: '—' },
            { label: 'Attendance', value: '—' },
          ]}
        />
      </Container>
    </ScrollView>
  );
}
