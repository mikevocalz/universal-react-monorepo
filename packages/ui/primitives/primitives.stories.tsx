import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Page, Main, Header, Footer, Nav, Section, Article, Aside,
  Figure, Figcaption, Address, Details, Summary,
  Heading, Paragraph, Text, Time, List, ListItem,
  Button, Link, Form, Fieldset, Legend, Label, Input, Textarea, Select,
  Table, TableHeader, TableBody, TableRow, TableCell, TableHeaderCell,
} from './index';

// §7: every primitive rendered semantically — the a11y addon audits each story.

const meta = { title: 'Primitives' } satisfies Meta;
export default meta;
type Story = StoryObj;

export const Landmarks: Story = {
  render: () => (
    <Page className="gap-4 bg-surface p-6">
      <Header className="border-b border-border pb-3">
        <Nav className="flex-row gap-4">
          <Link href="https://www.sosinspires.org" className="text-primary">Home</Link>
          <Link href="https://www.instagram.com/sosinspires/" className="text-primary">Instagram</Link>
        </Nav>
      </Header>
      <Main className="gap-4">
        <Section className="gap-2">
          <Heading level={2} className="font-display text-display-sm text-text">Rehearsals</Heading>
          <Article className="gap-1 rounded-card bg-surface-raised p-4 shadow-card">
            <Heading level={3} className="text-lg font-semibold text-text">Tuesday rehearsal</Heading>
            <Paragraph className="text-text-muted">Full choir — bring your Christmas folder.</Paragraph>
            <Time className="text-sm text-text-muted">7:00 PM</Time>
          </Article>
        </Section>
        <Aside className="rounded-card bg-surface-sunken p-4">
          <Paragraph className="text-sm text-text-muted">From the director</Paragraph>
        </Aside>
      </Main>
      <Footer className="border-t border-border pt-3">
        <Address className="text-sm text-text-muted">Harlem, New York</Address>
      </Footer>
    </Page>
  ),
};

export const ContentAndLists: Story = {
  render: () => (
    <Page className="gap-4 bg-surface p-6">
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} level={level} className="font-display text-text">
          Heading level {level}
        </Heading>
      ))}
      <Paragraph className="text-text">
        Body paragraph with <Text className="font-semibold text-accent">inline text</Text> inside.
      </Paragraph>
      <Figure className="gap-1">
        <Text className="text-4xl">🎵</Text>
        <Figcaption className="text-sm text-text-muted">A caption for the figure</Figcaption>
      </Figure>
      <Details className="rounded-md border border-border p-3">
        <Summary className="font-semibold text-text">Section notes (details/summary)</Summary>
        <Paragraph className="pt-2 text-text-muted">Sopranos: measures 12–24.</Paragraph>
      </Details>
      <List className="gap-1 pl-4">
        <ListItem className="text-text">Total Praise</ListItem>
        <ListItem className="text-text">Hallelujah Chorus</ListItem>
        <ListItem className="text-text">Order My Steps</ListItem>
      </List>
    </Page>
  ),
};

export const FormControls: Story = {
  render: () => (
    <Page className="max-w-content-form gap-4 bg-surface p-6">
      <Form className="gap-4">
        <Fieldset className="gap-3 rounded-md border border-border p-4">
          <Legend className="px-1 text-sm font-semibold text-text">Profile</Legend>
          <Label className="text-sm text-text">Full name</Label>
          <Input
            aria-label="Full name"
            placeholder="Your name"
            className="rounded-md border border-border bg-surface-raised p-3 text-text"
          />
          <Label className="text-sm text-text">Bio</Label>
          <Textarea
            aria-label="Bio"
            placeholder="A few words about you"
            className="min-h-24 rounded-md border border-border bg-surface-raised p-3 text-text"
          />
          <Label className="text-sm text-text">Voice part</Label>
          <Select
            aria-label="Voice part"
            value="soprano"
            className="rounded-md border border-border bg-surface-raised p-3 text-text"
          >
            <option value="soprano">Soprano</option>
            <option value="alto">Alto</option>
            <option value="tenor">Tenor</option>
            <option value="bass">Bass</option>
          </Select>
        </Fieldset>
        <Button className="items-center rounded-full bg-primary px-5 py-3">
          <Text className="font-medium text-on-primary">Save</Text>
        </Button>
        <Button
          aria-disabled
          className="items-center rounded-full bg-primary px-5 py-3 opacity-50"
        >
          <Text className="font-medium text-on-primary">Save (disabled)</Text>
        </Button>
      </Form>
    </Page>
  ),
};

export const DataTable: Story = {
  render: () => (
    <Page className="bg-surface p-6">
      <Table className="w-full">
        <TableHeader>
          <TableRow className="border-b border-border-strong">
            <TableHeaderCell className="p-2 text-left font-semibold text-text">Song</TableHeaderCell>
            <TableHeaderCell className="p-2 text-left font-semibold text-text">Key</TableHeaderCell>
            <TableHeaderCell className="p-2 text-left font-semibold text-text">Tempo</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="border-b border-border">
            <TableCell className="p-2 text-text">Total Praise</TableCell>
            <TableCell className="p-2 text-text-muted">E♭</TableCell>
            <TableCell className="p-2 text-text-muted">63</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="p-2 text-text">Order My Steps</TableCell>
            <TableCell className="p-2 text-text-muted">A♭</TableCell>
            <TableCell className="p-2 text-text-muted">72</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Page>
  ),
};
