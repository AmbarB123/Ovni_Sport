import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { Trophy, User, BarChart3, Search, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PublicLayout = () => {
  const navLinks = [
    { to: '/', text: 'Inicio', icon: Trophy },
    { to: '/buscar-torneo', text: 'Buscar Torneo', icon: Search },
    { to: '/player-card', text: 'Consultar Carnet', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-900/80 backdrop-blur-lg">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2">
            <Trophy className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">TorneosPro</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(({ to, text, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                    isActive ? 'text-primary' : 'text-gray-300'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {text}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Button asChild>
              <Link to="/login">
                <LogIn className="mr-2 h-4 w-4" />
                Acceso Admin
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-slate-900/50 py-6">
        <div className="container mx-auto px-4 md:px-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} TorneosPro. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;