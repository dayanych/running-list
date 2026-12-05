import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { IconType } from 'react-icons';
import { Link } from 'react-router-dom';

import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';

type Props = {
  label: string;
  icon: IconType;
  to?: string;
  compact?: boolean;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

/**
 * Renders a header icon action with a label revealed on hover or focus
 *
 * A button forwards its ref and props, so it can open a menu. A compact
 * action keeps its label hidden on narrow touch screens
 */
export const HeaderAction = forwardRef<HTMLButtonElement, Props>(
  (
    { label, icon: Icon, to, compact = false, className, ...buttonProps },
    ref,
  ) => {
    const actionClassName = cn(
      'header-action h-11 min-w-11 rounded-none px-2.5 duration-200 motion-reduce:transition-none',
      'text-ink-secondary hover:border-primary',
      compact && 'header-action--compact',
      className,
    );
    const content = (
      <>
        <Icon
          aria-hidden="true"
          className="size-5 shrink-0"
          strokeWidth={1.5}
        />
        <span className="header-action-label" aria-hidden="true">
          <span className="min-w-0 overflow-hidden">
            <span className="pl-2">{label}</span>
          </span>
        </span>
      </>
    );

    if (to) {
      return (
        <Button asChild variant="outline" className={actionClassName}>
          <Link to={to} aria-label={label}>
            {content}
          </Link>
        </Button>
      );
    }

    return (
      <Button
        ref={ref}
        type="button"
        variant="outline"
        className={actionClassName}
        aria-label={label}
        {...buttonProps}
      >
        {content}
      </Button>
    );
  },
);
HeaderAction.displayName = 'HeaderAction';
