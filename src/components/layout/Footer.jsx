const Footer = () => {
  return (
    <footer className="border-t border-slate-100 bg-white py-12">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="font-display font-black text-xl tracking-tighter text-slate-900">ZYNTHERA</span>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Next-Gen Emotional Intelligence</p>
          </div>
          
          <div className="flex items-center gap-8">
            <a href="#" className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] hover:text-blue-600 transition-colors">Contact Support</a>
          </div>

          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.3em]">
            © 2024 ZYNTHERA AI. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
