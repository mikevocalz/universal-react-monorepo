'use client';
/**
 * NativeWind v5 / react-native-css element wrappers (nativewind.dev/v5/guides/third-party-components).
 * The ONLY place useCssElement is called — components and screens import from here
 * (or from the primitives that compose these). PROMPT-3 grows this into the full
 * §7 semantic primitive set.
 *
 * Wrappers are written per-component (not via a generic helper): useCssElement's
 * prop-mapping type collapses TS when generically abstracted.
 */
import './rn-globals-shim';
import React from 'react';
import type { Role } from 'react-native';
import { useCssElement } from 'react-native-css';
import {
  View as RNView,
  Text as RNText,
  Pressable as RNPressable,
  TextInput as RNTextInput,
  ScrollView as RNScrollView,
} from 'react-native';
import {
  Main as EMain,
  Section as ESection,
  Article as EArticle,
  Nav as ENav,
  Header as EHeader,
  Footer as EFooter,
  H1 as EH1,
  H2 as EH2,
  H3 as EH3,
  P as EP,
} from '@expo/html-elements';

type CN = { className?: string };

// ---- RN primitives ----------------------------------------------------------

export const View = (props: React.ComponentProps<typeof RNView> & CN) =>
  useCssElement(RNView, props, { className: 'style' });
View.displayName = 'CSS(View)';

// RNW's Text defaults to black regardless of theme — the token default makes
// every text node adapt; explicit text-* classes still override (later in class list).
export const Text = ({ className, ...props }: React.ComponentProps<typeof RNText> & CN) =>
  useCssElement(RNText, { className: `text-text ${className ?? ''}`, ...props }, { className: 'style' });
Text.displayName = 'CSS(Text)';

export const Pressable = (props: React.ComponentProps<typeof RNPressable> & CN) =>
  useCssElement(RNPressable as React.ComponentType<object>, props, { className: 'style' } as never);
Pressable.displayName = 'CSS(Pressable)';

export const TextInput = (props: React.ComponentProps<typeof RNTextInput> & CN) =>
  useCssElement(RNTextInput, props, { className: 'style' });
TextInput.displayName = 'CSS(TextInput)';

export const ScrollView = (
  props: React.ComponentProps<typeof RNScrollView> & CN & { contentContainerClassName?: string },
) =>
  useCssElement(RNScrollView as React.ComponentType<object>, props, {
    className: 'style',
    contentContainerClassName: 'contentContainerStyle',
  } as never);
ScrollView.displayName = 'CSS(ScrollView)';

// ---- semantic elements (@expo/html-elements) --------------------------------
// Real HTML landmarks on web, correct accessibility roles on native (§7).

export const Main = (props: React.ComponentProps<typeof EMain> & CN) =>
  useCssElement(EMain, props, { className: 'style' });
Main.displayName = 'CSS(Main)';

export const Section = (props: React.ComponentProps<typeof ESection> & CN) =>
  useCssElement(ESection, props, { className: 'style' });
Section.displayName = 'CSS(Section)';

export const Article = (props: React.ComponentProps<typeof EArticle> & CN) =>
  useCssElement(EArticle, props, { className: 'style' });
Article.displayName = 'CSS(Article)';

export const Nav = (props: React.ComponentProps<typeof ENav> & CN) =>
  useCssElement(ENav, props, { className: 'style' });
Nav.displayName = 'CSS(Nav)';

export const Header = (props: React.ComponentProps<typeof EHeader> & CN) =>
  useCssElement(EHeader, props, { className: 'style' });
Header.displayName = 'CSS(Header)';

export const Footer = (props: React.ComponentProps<typeof EFooter> & CN) =>
  useCssElement(EFooter, props, { className: 'style' });
Footer.displayName = 'CSS(Footer)';

export const H1 = ({ className, ...props }: React.ComponentProps<typeof EH1> & CN) =>
  useCssElement(EH1, { className: `text-text ${className ?? ''}`, ...props }, { className: 'style' });
H1.displayName = 'CSS(H1)';

export const H2 = ({ className, ...props }: React.ComponentProps<typeof EH2> & CN) =>
  useCssElement(EH2, { className: `text-text ${className ?? ''}`, ...props }, { className: 'style' });
H2.displayName = 'CSS(H2)';

export const H3 = ({ className, ...props }: React.ComponentProps<typeof EH3> & CN) =>
  useCssElement(EH3, { className: `text-text ${className ?? ''}`, ...props }, { className: 'style' });
H3.displayName = 'CSS(H3)';

// RNW maps role="paragraph" to a real <p>; RN's Role type lags behind, hence the cast.
const PWithRole = (props: React.ComponentProps<typeof EP>) => (
  <EP role={'paragraph' as Role} {...props} />
);
export const P = ({ className, ...props }: React.ComponentProps<typeof EP> & CN) =>
  useCssElement(PWithRole, { className: `text-text ${className ?? ''}`, ...props }, { className: 'style' });
P.displayName = 'CSS(P)';
