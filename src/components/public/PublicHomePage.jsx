import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trophy, Search, UserPlus, BarChart3 } from 'lucide-react';

const FeatureCard = ({ icon, title, description, linkTo }) => (
  <motion.div whileHover={{ y: -5, scale: 1.02 }} className="h-full">
    <Link to={linkTo} className="block h-full">
      <Card className="glass-effect h-full flex flex-col text-center items-center p-6 hover:border-primary/50 transition-colors duration-300">
        <CardHeader className="p-0">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            {icon}
          </div>
          <CardTitle className="text-white text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 mt-2">
          <CardDescription className="text-gray-400">{description}</CardDescription>
        </CardContent>
      </Card>
    </Link>
  </motion.div>
);

const PublicHomePage = () => {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 sports-pattern opacity-50"></div>
      <div className="relative z-10 container mx-auto px-4 md:px-6 py-20 md:py-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Trophy className="mx-auto h-20 w-20 text-primary" />
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            Bienvenido al Portal de Torneos
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-gray-300">
            Encuentra torneos, inscríbete, consulta tu carnet de jugador y sigue las clasificaciones en tiempo real.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Button asChild size="lg">
              <Link to="/buscar-torneo">
                <Search className="mr-2 h-5 w-5" />
                Buscar un Torneo
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/player-card">
                Consultar mi Carnet
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>

      <div className="relative z-10 pb-20 md:pb-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<UserPlus size={32} />}
              title="Inscripción Fácil"
              description="Encuentra tu torneo y equipo, y regístrate como jugador en pocos pasos."
              linkTo="/buscar-torneo"
            />
            <FeatureCard
              icon={<BarChart3 size={32} />}
              title="Clasificación en Vivo"
              description="Sigue la tabla de posiciones de tus torneos favoritos actualizada al instante."
              linkTo="/buscar-torneo"
            />
            <FeatureCard
              icon={<Search size={32} />}
              title="Consulta tu Carnet"
              description="Accede a tu carnet digital de jugador en cualquier momento y lugar."
              linkTo="/player-card"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicHomePage;