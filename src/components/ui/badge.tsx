import * as React from 'react'

import { cn } from '@/lib/utils'

const badgeVariants = (
  props: React.HTMLAttributes<HTMLDivElement> & {
    variant?: 'default' | 'secondary' | 'destructive' | 'outline'
  }
) => {
  const { variant = 'default', className, ...rest } = props
  return (
    <div
      {...rest}
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        {
          default: 'bg-primary text-primary-foreground',
          secondary: 'bg-secondary text-secondary-foreground',
          destructive:
            'bg-destructive text-destructive-foreground hover:bg-destructive/80',
          outline: 'border-input text-muted-foreground',
        },
        className,
      )}
    />
  )
}

const Badge = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof badgeVariants>
>((props, ref) => <badgeVariants ref={ref} {...props} />)
Badge.displayName = 'Badge'

export { Badge, badgeVariants }
