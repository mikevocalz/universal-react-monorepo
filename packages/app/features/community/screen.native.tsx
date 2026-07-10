import { ScrollView } from '@sos/ui/tw';
import { Container, PostCard } from '@sos/ui';

// Native fork — placeholder feed; real data wiring lands in PROMPT-10.
export function CommunityScreen() {
  return (
    <ScrollView className="flex-1 bg-surface">
      <Container width="feed" className="gap-3 py-4">
        <PostCard
          authorName="Denise Carter"
          voicePart="alto"
          timestamp="3h"
          reactions={[{ key: 'amen', glyph: '🙏', count: 12 }, { key: 'heart', glyph: '♥', count: 21 }]}
          commentCountLabel="6 comments"
        >
          What a rehearsal tonight — the new arrangement gave me chills.
        </PostCard>
        <PostCard authorName="Marcus Lee" voicePart="bass" timestamp="1d" prayerRequest
          reactions={[{ key: 'amen', glyph: '🙏', count: 34 }]}>
          Please keep my grandmother in your prayers this week.
        </PostCard>
      </Container>
    </ScrollView>
  );
}
