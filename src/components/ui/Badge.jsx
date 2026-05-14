import { cn } from '@utils/cn';

const Badge = ({ children, variant = "info", className, ...props }) => {
  const variants = {
    success: "status-badge-success",
    warning: "status-badge-warning",
    error: "status-badge-error",
    info: "status-badge-info",
    outline: "border border-slate-200 text-slate-500 bg-transparent",
  };

  return (
    <span 
      className={cn("status-badge", variants[variant], className)} 
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
