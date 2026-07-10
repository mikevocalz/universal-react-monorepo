import { Main, Section } from '@sos/ui/tw';
import { Container, PostCard, Heading } from '@sos/ui';

// Web fork — semantic landmarks; real data wiring lands in PROMPT-10.
export function CommunityScreen() {
  return (
    <Main className="flex-1 bg-surface py-6">
      <Container width="feed" className="gap-3">
        <Heading level={1} size="display-sm">Community</Heading>
        <Section className="gap-3">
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
        </Section>
      </Container>
    </Main>
  );
}
