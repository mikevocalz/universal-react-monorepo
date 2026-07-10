/** §11.1: pre-rendered layout widths (phone / tablet / desktop classes). */
export const LAYOUT_WIDTHS = { phone: 750, tablet: 1100, desktop: 1600 } as const;
export type LayoutWidth = keyof typeof LAYOUT_WIDTHS;
