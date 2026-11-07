import type { ComponentProps } from 'react';
import { Arrow } from './arrow';

type Props = ComponentProps<'a'> & { variant?: 'primary' | 'secondary'; arrow?: boolean };
export function ButtonLink({ variant = 'primary', arrow = true, className = '', children, ...props }: Props) {
  return <a className={`button button--${variant} ${className}`} {...props}>{children}{arrow && <Arrow />}</a>;
}
