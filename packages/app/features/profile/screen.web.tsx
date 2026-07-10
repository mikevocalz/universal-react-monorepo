import { Main } from '@sos/ui/tw';
import { Container, ProfileHeader } from '@sos/ui';

// Web fork — real session data lands in PROMPT-6.
export function ProfileScreen() {
  return (
    <Main className="min-h-screen w-full flex-1 bg-surface py-6">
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
    </Main>
  );
}
