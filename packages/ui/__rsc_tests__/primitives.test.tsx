/// <reference types="jest-expo/rsc/expect" />
// @ts-expect-error — internal util; flight snapshots are nondeterministic
// (dev debug rows carry timestamps + absolute paths), so we assert structure.
import { renderJsxToFlightStringAsync } from 'jest-expo/src/rsc-utils';
import {
  Page, Main, Header, Nav, Section, Article,
  Heading, Paragraph, Text, Button,
} from '../primitives/index';

// §7/§4.1: primitives are 'use client' leaves — a server tree composes them,
// so the flight payload must reference each as a client module, per platform.
it('primitive landmark tree renders to RSC flight', async () => {
  const jsx = (
    <Page className="bg-surface">
      <Header>
        <Nav>
          <Text>SOS</Text>
        </Nav>
      </Header>
      <Main>
        <Section>
          <Article>
            <Heading level={2}>Rehearsal</Heading>
            <Paragraph>Tuesday 7 PM</Paragraph>
            <Button>
              <Text>RSVP</Text>
            </Button>
          </Article>
        </Section>
      </Main>
    </Page>
  );
  const flight: string = await renderJsxToFlightStringAsync(jsx);

  // every primitive crosses the boundary as a client module reference
  for (const name of [
    'Page', 'Header', 'Nav', 'Text', 'Main', 'Section', 'Article',
    'Heading', 'Paragraph', 'Button',
  ]) {
    expect(flight).toContain(`"${name}"`);
    expect(flight).toMatch(new RegExp(`I\\["primitives/index.tsx",\\[\\],"${name}"`));
  }
  // server-rendered tree row carries the props through
  expect(flight).toContain('"className":"bg-surface"');
  expect(flight).toContain('"level":2');
  expect(flight).toContain('"Tuesday 7 PM"');
});
