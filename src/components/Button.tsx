import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { assetUrl } from '../app/assets';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'icon';
export type ButtonSize = 'kid' | 'compact';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pressed?: boolean;
  iconSrc?: string;
  iconAlt?: string;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'kid',
  pressed = false,
  iconSrc,
  iconAlt = '',
  disabled = false,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const isIconOnly = variant === 'icon' && !children;

  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    isIconOnly ? styles.iconOnly : '',
    pressed ? styles.pressed : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      aria-pressed={pressed || undefined}
      {...rest}
    >
      {iconSrc ? (
        <img
          src={assetUrl(iconSrc)}
          alt={iconAlt}
          className={styles.iconImg}
          aria-hidden={!iconAlt}
        />
      ) : null}
      {children ? <span className={styles.label}>{children}</span> : null}
    </button>
  );
}
