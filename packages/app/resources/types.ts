export interface ResourceFolder {
  id: string;
  name: string;
  folderType?: string;
  parentId?: string;
  itemCount: number;
}

export interface ResourceItem {
  id: string;
  kind: 'file' | 'link' | 'song_ref' | 'media_ref';
  title: string;
  fileType?: string;
  sizeBytes?: number;
  songId?: string;
  mediaItemId?: string;
  url?: string;
  /** resolved short-lived signed URL for files (§6) */
  fileUrl?: string;
}
