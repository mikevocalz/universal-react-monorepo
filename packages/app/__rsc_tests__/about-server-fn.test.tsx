/// <reference types="jest-expo/rsc/expect" />
// @ts-expect-error — internal util; flight output carries volatile debug rows,
// so we assert structure (see packages/ui/__rsc_tests__ for the pattern).
import { renderJsxToFlightStringAsync } from 'jest-expo/src/rsc-utils';
import { renderAboutCard } from '../about/server/render-about-card';

// §4.1 acceptance: the demo Server Function renders to a flight payload on
// every platform (ios/android/web runners).
it('renderAboutCard streams canon content to RSC flight', async () => {
  const jsx = await renderAboutCard();
  const flight: string = await renderJsxToFlightStringAsync(jsx);
  expect(flight).toContain('Songs of Solomon');
  expect(flight).toContain('Bishop Chantel Renee Wright');
  expect(flight).toContain('uplift, inspire, serve, educate and entertain');
});
