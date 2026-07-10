import { tv, type VariantProps } from 'tailwind-variants';
import {
  Heading as PrimitiveHeading,
  type HeadingProps as PrimitiveHeadingProps,
} from './primitives';

const heading = tv({
  base: 'font-display text-text',
  variants: {
    size: {
      'display-2xl': 'text-display-2xl',
      'display-xl': 'text-display-xl',
      'display-lg': 'text-display-lg',
      'display-md': 'text-display-md',
      'display-sm': 'text-display-sm',
      title: 'text-2xl font-semibold',
    },
    tone: {
      default: 'text-text',
      muted: 'text-text-muted',
      primary: 'text-primary',
      accent: 'text-accent',
      inverse: 'text-text-inverse',
    },
  },
  defaultVariants: { size: 'display-md', tone: 'default' },
});

export interface HeadingProps
  extends PrimitiveHeadingProps,
    VariantProps<typeof heading> {}

export function Heading({ level = 1, size, tone, className, ...props }: HeadingProps) {
  return (
    <PrimitiveHeading
      level={level}
      className={heading({ size, tone, className })}
      {...props}
    />
  );
}
