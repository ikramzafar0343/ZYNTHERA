import { cn } from "@utils/cn";

export const Card = ({ className, hoverable, ...props }) => (
  <div
    className={cn(
      "rounded-[2.5rem] border border-slate-100 bg-white text-card-foreground shadow-xl shadow-slate-200/40 transition-all duration-500",
      hoverable && "hover:shadow-2xl hover:shadow-blue-500/10 hover:scale-[1.01] cursor-pointer",
      className
    )}
    {...props}
  />
);

export const CardHeader = ({ className, ...props }) => (
  <div className={cn("flex flex-col space-y-1.5 p-8", className)} {...props} />
);

export const CardTitle = ({ className, ...props }) => (
  <h3 className={cn("font-display font-black text-slate-800 tracking-tight leading-tight", className)} {...props} />
);

export const CardDescription = ({ className, ...props }) => (
  <p className={cn("text-xs font-medium text-slate-400 uppercase tracking-widest", className)} {...props} />
);

export const CardContent = ({ className, ...props }) => (
  <div className={cn("p-8 pt-0", className)} {...props} />
);

export const CardFooter = ({ className, ...props }) => (
  <div className={cn("flex items-center p-8 pt-0 border-t border-slate-50 mt-auto", className)} {...props} />
);
