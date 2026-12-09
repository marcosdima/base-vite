import type React from 'react';

export type PresentationCardAccent = 'blue' | 'purple' | 'green' | 'amber';

export interface PresentationCardProps extends React.HTMLAttributes<HTMLElement> {
  accent?: PresentationCardAccent;
  as?: 'article' | 'section' | 'aside' | 'div';
  children: React.ReactNode;
}

/**
 * Contenedor estándar de tarjeta para las láminas de presentación.
 * Hereda el espacio que le asigna el layout de la lámina dentro de `.pres-stage`.
 */
export function PresentationCard({
  accent,
  as: Tag = 'article',
  className = '',
  children,
  ...rest
}: PresentationCardProps) {
  const accentClass = accent ? `pres-card-accent-${accent}` : '';
  const classes = ['pres-card', accentClass, className].filter(Boolean).join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
