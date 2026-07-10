import { tv, type VariantProps } from 'tailwind-variants';
import { Text as TWText } from './tw';

const text = tv({
  base: 'font-sans text-text',
  variants: {
    variant: {
      display: 'font-display text-display-md',
      title: 'font-display text-2xl font-semibold',
      heading: 'text-lg font-semibold',
      body: 'text-base',
      caption: 'text-sm',
      label: 'text-xs font-medium uppercase tracking-wide',
    },
    tone: {
      default: 'text-text',
      muted: 'text-text-muted',
      accent: 'text-accent',
      primary: 'text-primary',
      inverse: 'text-text-inverse',
      danger: 'text-danger',
    },
  },
  defaultVariants: { variant: 'body', tone: 'default' },
});

export interface TextProps
  extends React.ComponentProps<typeof TWText>,
    VariantProps<typeof text> {}

export function Text({ variant, tone, className, ...props }: TextProps) {
  return <TWText className={text({ variant, tone, className })} {...props} />;
}
