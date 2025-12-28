import React from 'react';
import { cn } from './Button';

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                'rounded-xl border border-gray-100 bg-white text-gray-950 shadow-sm transition-shadow hover:shadow-md backdrop-blur-sm bg-opacity-90 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-100',
                className
            )}
            {...props}
        />
    )
);
Card.displayName = 'Card';

export { Card };
