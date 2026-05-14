import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';
import Button from '@components/ui/Button';
import { Card, CardContent } from '@components/ui/Card';

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    className="flex flex-col items-center p-6 text-center space-y-4 bg-white/50 backdrop-blur-sm hover:bg-white transition-all border border-blue-50/50 rounded-2xl shadow-sm hover:shadow-md group"
  >
    <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500 transition-colors duration-300">
      <Icon className="text-blue-600 text-2xl group-hover:text-white transition-colors duration-300" aria-hidden="true" />
    </div>
    <div className="space-y-2">
      <h3 className="font-display font-bold text-slate-800">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed assistant-text">{description}</p>
    </div>
  </motion.div>
);

const Welcome = () => {
  const features = [
    {
      icon: Icons.HiOutlineLightBulb,
      title: "AI Emotion Detection",
      description: "Understands your emotional state in real time",
      delay: 0.1
    },
    {
      icon: Icons.FiBarChart2,
      title: "Mood Tracking",
      description: "Track your daily mental health journey",
      delay: 0.2
    },
    {
      icon: Icons.FiMessageCircle,
      title: "AI Chat Support",
      description: "Talk to an intelligent emotional support assistant",
      delay: 0.3
    },
    {
      icon: Icons.HiOutlineShieldCheck,
      title: "Emergency Support",
      description: "Instant help during crisis situations",
      delay: 0.4
    },
    {
      icon: Icons.HiOutlineDocumentReport,
      title: "Mental Health Reports",
      description: "Weekly and monthly emotional insights",
      delay: 0.5
    }
  ];

  return (
    <div className="min-h-screen bg-[#fcfdff] pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-4 flex flex-col items-center overflow-hidden">
        {/* Decorative background glows */}
        <div className="absolute top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] -z-10" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-4xl space-y-8 text-center mb-12 mx-auto"
        >
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-display font-black text-slate-900 tracking-tighter leading-none">
              AI Powered <br />
              <span className="text-blue-600">Emotional Wellness</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
              Experience a revolutionary approach to mental health. ZYNTHERA uses advanced AI to analyze your emotions and provide personalized wellness journeys.
            </p>
          </div>
        </motion.div>

        {/* Floating Icons Visualization */}
        <div className="relative w-full max-w-md h-64 mb-12">
          <motion.div
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute top-0 left-1/4"
          >
            <Icons.FiHeart className="text-blue-300 text-7xl opacity-40 blur-[1px]" aria-hidden="true" />
          </motion.div>
          <motion.div
            animate={{ 
              y: [0, 20, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            className="absolute bottom-4 right-1/4"
          >
            <Icons.FiMentalHealth className="text-blue-500 text-8xl" aria-hidden="true" />
          </motion.div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl animate-pulse" />
        </div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="w-full max-w-2xl px-4"
        >
          <Card className="border-none shadow-2xl shadow-blue-500/10 bg-white/80 backdrop-blur-md rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-600/30">
                <Icons.FiMentalHealth className="text-white text-3xl" aria-hidden="true" />
              </div>
              <div className="space-y-4 text-center md:text-left">
                <h2 className="text-2xl font-display font-bold text-slate-800">What is this app?</h2>
                <p className="text-slate-500 leading-relaxed assistant-text">
                  This platform uses Artificial Intelligence to analyze emotions, track mood patterns, and provide personalized mental health support in real time.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Core Features */}
      <section className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <span className="text-slate-400 font-semibold uppercase tracking-widest text-sm">Core Features</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
          {features.map((feature, i) => (
            <FeatureCard key={i} {...feature} />
          ))}
        </div>
      </section>

      {/* Auth Actions */}
      <section className="container mx-auto px-4 py-12 flex flex-col items-center space-y-8">
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <Link to={ROUTES.LOGIN} className="flex-1">
            <Button size="lg" className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-700 hover:to-blue-500 shadow-xl shadow-blue-500/25 border-none h-14 text-base font-bold">
              Login
            </Button>
          </Link>
          <Link to={ROUTES.REGISTER} className="flex-1">
            <Button variant="outline" size="lg" className="w-full rounded-2xl border-blue-200 text-blue-600 hover:bg-blue-50 h-14 text-base font-bold">
              Register
            </Button>
          </Link>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="container mx-auto px-4 py-12 mt-12">
        <div className="text-center space-y-8">
          <p className="text-slate-400 text-sm font-medium">Your privacy and emotional safety are our top priority.</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-12">
            {[
              { icon: Icons.FiShield, text: "Secure AI System" },
              { icon: Icons.FiLock, text: "Private Data Handling" },
              { icon: Icons.FiHeart, text: "No Judgment Environment" },
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-2 text-blue-600/80 font-semibold text-sm">
                <badge.icon className="text-lg" aria-hidden="true" />
                <span>{badge.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Welcome;
