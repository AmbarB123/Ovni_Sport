import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Users, Calendar, Award } from 'lucide-react';

const AuthLayout = ({ children, title, subtitle }) => {
  const floatingIcons = [
    { Icon: Trophy, delay: 0, x: 100, y: 50 },
    { Icon: Users, delay: 0.5, x: -80, y: 100 },
    { Icon: Calendar, delay: 1, x: 120, y: -60 },
    { Icon: Award, delay: 1.5, x: -100, y: -80 }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sports-pattern relative overflow-hidden">
      {/* Floating Background Icons */}
      {floatingIcons.map(({ Icon, delay, x, y }, index) => (
        <motion.div
          key={index}
          className="absolute opacity-10 text-emerald-400"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: 0.1, 
            scale: 1,
            x: [0, x, 0],
            y: [0, y, 0]
          }}
          transition={{ 
            duration: 8,
            delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Icon size={80} />
        </motion.div>
      ))}

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center lg:text-left space-y-6"
        >
          <div className="space-y-4">
            <motion.div
              className="inline-flex items-center gap-3 mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 pulse-glow">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold gradient-text">TorneosPro</span>
            </motion.div>
            
            <motion.h1
              className="text-4xl lg:text-6xl font-bold text-white leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Gestiona Torneos
              <span className="gradient-text block">Como un Profesional</span>
            </motion.h1>
            
            <motion.p
              className="text-xl text-gray-300 max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              La plataforma definitiva para organizar torneos deportivos multiempresa con herramientas avanzadas de gestión.
            </motion.p>
          </div>

          <motion.div
            className="grid grid-cols-2 gap-4 max-w-md mx-auto lg:mx-0"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            {[
              { icon: Users, text: "Gestión de Equipos" },
              { icon: Calendar, text: "Calendarios Dinámicos" },
              { icon: Trophy, text: "Torneos Personalizados" },
              { icon: Award, text: "Reportes Avanzados" }
            ].map(({ icon: Icon, text }, index) => (
              <div key={index} className="flex items-center gap-2 text-gray-300">
                <Icon className="w-5 h-5 text-emerald-400" />
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Side - Auth Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-md mx-auto"
        >
          <div className="glass-effect rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
              <p className="text-gray-400">{subtitle}</p>
            </div>
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;