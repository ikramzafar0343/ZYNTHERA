import { useRouteError, isRouteErrorResponse, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import Button from '@components/ui/Button';

const GlobalErrorBoundary = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = "System Exception";
  let message = "An unexpected error occurred in the ZYNTHERA engine.";
  let code = "500";

  if (isRouteErrorResponse(error)) {
    code = error.status.toString();
    if (error.status === 404) {
      title = "Module Not Found";
      message = "The requested resource could not be located on the ZYNTHERA network.";
    } else if (error.status === 401) {
      title = "Authentication Required";
      message = "You must be authenticated to access this secure terminal.";
    } else if (error.status === 403) {
      title = "Access Denied";
      message = "You do not have the required permissions for this operation.";
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Neural Network Background Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20" aria-hidden="true">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(239,68,68,0.1),transparent)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-xl text-center"
      >
        <div className="mb-10 inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] bg-red-500/10 border border-red-500/20 text-red-500 shadow-2xl shadow-red-500/10">
          <Icons.FiAlertCircle size={48} className="animate-pulse" aria-hidden="true" />
        </div>

        <div className="space-y-4 mb-12">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.5em] mb-2">Error Protocol {code}</span>
            <h1 className="text-4xl font-display font-black text-white tracking-tighter leading-none">{title}</h1>
          </div>
          <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-md mx-auto">
            {message}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            onClick={() => window.location.reload()}
            variant="primary" 
            size="lg"
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 shadow-xl shadow-red-600/20 px-8"
          >
            <Icons.FiRefreshCw className="mr-2" aria-hidden="true" />
            Restart Module
          </Button>
          <Button 
            onClick={() => navigate('/')}
            variant="glass" 
            size="lg"
            className="w-full sm:w-auto bg-white/5 border-white/10 text-white hover:bg-white/10 px-8"
          >
            <Icons.FiHome className="mr-2" aria-hidden="true" />
            Return Home
          </Button>
        </div>

        <div className="mt-16 pt-8 border-t border-white/5">
          <div className="flex items-center justify-center gap-2 text-slate-600">
            <Icons.FiShield size={16} aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Diagnostic logs have been encrypted and sent to ZYNTHERA Core.</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default GlobalErrorBoundary;
