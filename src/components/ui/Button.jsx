import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@utils/cn';

const Button = forwardRef(({ className, variant = "primary", size = "md", isLoading, leftIcon: LeftIcon, rightIcon: RightIcon, children, ...props }, ref) => {
  const variants = {
    primary: "bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700",
    secondary: "bg-slate-900 text-white shadow-lg shadow-slate-900/10 hover:bg-black",
    outline: "border-2 border-blue-600 bg-transparent text-blue-600 hover:bg-blue-50",
    ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
    danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100",
    glass: "bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20",
  };

  const sizes = {
    xs: "h-8 px-3 text-[9px] rounded-lg",
    sm: "h-9 px-4 text-[10px] rounded-lg",
    md: "h-12 px-6 text-[11px] rounded-xl",
    lg: "h-14 px-8 text-sm rounded-2xl",
    xl: "h-16 px-10 text-base rounded-[1.25rem]",
    icon: "h-10 w-10 rounded-xl",
  };

  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      disabled={isLoading}
      className={cn(
        "inline-flex items-center justify-center font-display font-black uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 disabled:pointer-events-none disabled:opacity-50 gap-2.5 premium-transition",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {LeftIcon && <LeftIcon size={size === 'sm' ? 14 : 18} />}
          {children}
          {RightIcon && <RightIcon size={size === 'sm' ? 14 : 18} />}
        </>
      )}
    </motion.button>
  );
});

Button.displayName = "Button";

export default Button;
