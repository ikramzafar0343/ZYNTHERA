import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@utils/cn";

const Input = forwardRef(({ className, type, error, icon: Icon, rightElement, label, ...props }, ref) => {
  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] pl-1">
          {label}
        </label>
      )}
      <div className="relative flex items-center group">
        {Icon && (
          <div className="absolute left-5 text-slate-300 group-focus-within:text-blue-600 transition-colors">
            <Icon size={20} />
          </div>
        )}
        <input
          type={type}
          className={cn(
            "flex h-16 w-full rounded-2xl border border-slate-100 bg-white px-5 py-4 text-sm font-medium transition-all placeholder:text-slate-300 focus-visible:outline-none focus-visible:ring-8 focus-visible:ring-blue-500/5 focus-visible:border-blue-500/30 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm",
            Icon && "pl-14",
            rightElement && "pr-14",
            error && "border-red-200 focus-visible:ring-red-500/5 focus-visible:border-red-500/30",
            className
          )}
          ref={ref}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-5 text-slate-300 cursor-pointer hover:text-slate-600 transition-colors">
            {rightElement}
          </div>
        )}
      </div>
      {error && (
        <motion.p 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] text-red-500 font-bold uppercase tracking-wider pl-1"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
