export interface SongPart {
  id: string;
  part: 'soprano' | 'alto' | 'tenor' | 'bass' | 'piano' | 'solo' | 'accompaniment' | 'full';
  /** resolved short-lived signed URL (§6) */
  audioUrl?: string;
  durationSeconds?: number;
}

export interface SongDetail {
  id: string;
  title: string;
  composer?: string;
  arranger?: string;
  songKey?: string;
  tempoBpm?: number;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  durationSeconds?: number;
  coverUri?: string;
  lyrics?: string;
  historyNotes?: string;
  parts: SongPart[];
  sheetPdfUrl?: string;
  sheetPageCount?: number;
}

export interface SongSummary {
  id: string;
  title: string;
  composer?: string;
  songKey?: string;
  tempoBpm?: number;
  durationSeconds?: number;
  coverUri?: string;
}
