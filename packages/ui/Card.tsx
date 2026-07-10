import { tv, type VariantProps } from 'tailwind-variants';
import { Article } from './primitives';

const card = tv({
  base: 'rounded-card bg-surface-raised',
  variants: {
    elevation: {
      flat: 'border border-border',
      card: 'shadow-card',
      raised: 'shadow-raised',
    },
    padded: { true: 'p-4', false: 'overflow-hidden' },
  },
  defaultVariants: { elevation: 'card', padded: true },
});

export interface CardProps
  extends React.ComponentProps<typeof Article>,
    VariantProps<typeof card> {}

export function Card({ elevation, padded, className, ...props }: CardProps) {
  return <Article className={card({ elevation, padded, className })} {...props} />;
}
