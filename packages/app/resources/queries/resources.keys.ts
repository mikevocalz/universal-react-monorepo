export const resourcesKeys = {
  all: ['resources'] as const,
  folders: () => [...resourcesKeys.all, 'folders'] as const,
  folderItems: (folderId: string) => [...resourcesKeys.all, 'folder', folderId] as const,
};
