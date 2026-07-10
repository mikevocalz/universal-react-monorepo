// @sos/ui — pure presentational components (§3.3: depends only on theme/shared).
// Primitives: '@sos/ui/primitives' · styling wrappers: '@sos/ui/tw'.

// layout
export { Container, type ContainerProps } from './layout/Container';

// core
export { Text, type TextProps } from './Text';
export { Heading, type HeadingProps } from './Heading';
export { Button, type ButtonProps } from './Button';
export { IconButton, type IconButtonProps } from './IconButton';
export { Card, type CardProps } from './Card';
export {
  Badge, RoleBadge, VoicePartBadge, SectionBadge,
  type BadgeProps, type VoicePart,
} from './Badge';
export { Avatar, MemberAvatar, type AvatarProps, type MemberAvatarProps } from './Avatar';

// forms
export { TextField, type TextFieldProps } from './TextField';
export { Textarea, type TextareaProps } from './Textarea';
export { Select, type SelectProps } from './Select';
export { Checkbox, type CheckboxProps } from './Checkbox';
export { Switch, type SwitchProps } from './Switch';
export { FormField, type FormFieldProps } from './FormField';
export { ErrorMessage, type ErrorMessageProps } from './ErrorMessage';
export { SearchBar, type SearchBarProps } from './SearchBar';

// feedback
export { EmptyState, type EmptyStateProps } from './EmptyState';
export { LoadingSkeleton, type LoadingSkeletonProps } from './LoadingSkeleton';
export { Toast, type ToastProps } from './Toast';

// overlays + nav
export { Dialog, DialogCard, type DialogProps } from './Dialog';
export { BottomSheet, SheetSurface, type BottomSheetProps } from './BottomSheet';
export { DrawerContent, type DrawerContentProps } from './DrawerContent';
export { TabBar, type TabBarProps } from './TabBar';
export { Toolbar, type ToolbarProps } from './Toolbar';
export { TabBarAccessory, type TabBarAccessoryProps } from './TabBarAccessory';

// cards
export { MediaCard, type MediaCardProps } from './MediaCard';
export { SongCard, type SongCardProps } from './SongCard';
export { ResourceCard, type ResourceCardProps } from './ResourceCard';
export { RehearsalCard, type RehearsalCardProps } from './RehearsalCard';
export { EventCard, type EventCardProps } from './EventCard';
export { AnnouncementCard, type AnnouncementCardProps } from './AnnouncementCard';
export { FolderCard, type FolderCardProps } from './FolderCard';
export { DocumentCard, type DocumentCardProps } from './DocumentCard';

// social
export { ReactionBar, type ReactionBarProps, type Reaction } from './ReactionBar';
export { PostCard, type PostCardProps } from './PostCard';
export { CommentCard, type CommentCardProps } from './CommentCard';
export { Composer, type ComposerProps } from './Composer';
export { ProfileHeader, type ProfileHeaderProps } from './ProfileHeader';
export { MemberCard, type MemberCardProps } from './MemberCard';

// player
export { MiniAudioPlayer, type MiniAudioPlayerProps } from './MiniAudioPlayer';
export { AudioPlayer, type AudioPlayerProps } from './AudioPlayer';
export { VideoPlayer, type VideoPlayerProps } from './VideoPlayer';
export { useSizeClass, type SizeClass } from './use-size-class';
