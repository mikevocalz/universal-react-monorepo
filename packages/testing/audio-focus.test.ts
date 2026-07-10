/** §11.1 acceptance: the audio-focus arbiter is unit-tested — one owner,
 *  taking focus pauses the other, release clears. */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  registerFocusHandler, requestAudioFocus, releaseAudioFocus,
  getAudioFocusOwner, __resetAudioFocus,
} from '../app/player/service/audio-focus.ts';

beforeEach(() => __resetAudioFocus());

test('taking focus pauses the previous owner', () => {
  let mediaPaused = 0;
  let practicePaused = 0;
  registerFocusHandler('media-player', () => { mediaPaused += 1; });
  registerFocusHandler('practice-engine', () => { practicePaused += 1; });

  requestAudioFocus('media-player');
  assert.equal(getAudioFocusOwner(), 'media-player');
  assert.equal(mediaPaused, 0);

  requestAudioFocus('practice-engine');       // §11.1: starting one pauses the other
  assert.equal(getAudioFocusOwner(), 'practice-engine');
  assert.equal(mediaPaused, 1);

  requestAudioFocus('media-player');
  assert.equal(practicePaused, 1);
  assert.equal(getAudioFocusOwner(), 'media-player');
});

test('re-requesting focus as the current owner does not self-pause', () => {
  let paused = 0;
  registerFocusHandler('media-player', () => { paused += 1; });
  requestAudioFocus('media-player');
  requestAudioFocus('media-player');
  assert.equal(paused, 0);
});

test('release clears ownership; only the owner can release', () => {
  registerFocusHandler('media-player', () => undefined);
  requestAudioFocus('media-player');
  releaseAudioFocus('practice-engine');       // not the owner — no-op
  assert.equal(getAudioFocusOwner(), 'media-player');
  releaseAudioFocus('media-player');
  assert.equal(getAudioFocusOwner(), null);
});

test('unregistering the current owner clears ownership', () => {
  const off = registerFocusHandler('media-player', () => undefined);
  requestAudioFocus('media-player');
  off();
  assert.equal(getAudioFocusOwner(), null);
});
