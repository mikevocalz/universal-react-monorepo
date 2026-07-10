// User theme override — native. Appearance drives light-dark() resolution.
// MMKV persistence arrives with the state infra (PROMPT-8); until then the
// override lasts for the session.
import { Appearance } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_COOKIE = 'sos-theme';

export function setThemePreference(pref: ThemePreference) {
  Appearance.setColorScheme(pref === 'system' ? 'unspecified' : pref);
}
