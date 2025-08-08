import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Helmet } from 'react-helmet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Search, Trophy, ArrowRight } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SearchTournamentPage = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) {
      toast({
        variant: 'destructive',
        title: 'Búsqueda vacía',
        description: 'Por favor, introduce un término de búsqueda.',
      });
      return;
    }
    setLoading(true);
    setHasSearched(true);
    try {
      const { data, error } = await supabase
        .from('tournaments')
        .select('*, companies(slug, name, logo_url)')
        .ilike('name', `%${searchTerm}%`)
        .eq('status', 'active');

      if (error) throw error;
      setTournaments(data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error en la búsqueda',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Buscar Torneo - TorneosPro</title>
        <meta name="description" content="Encuentra y participa en los mejores torneos deportivos." />
      </Helmet>
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h1 className="text-4xl font-bold text-white">Encuentra tu Torneo</h1>
          <p className="text-gray-400 mt-4">Busca por nombre para encontrar torneos activos y consultar toda su información.</p>
        </div>

        <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2 mb-12">
          <Input
            type="text"
            placeholder="Nombre del torneo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-lg"
          />
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          </Button>
        </form>

        <div>
          {loading ? (
            <div className="flex justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : hasSearched ? (
            tournaments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tournaments.map((t) => (
                  <Card key={t.id} className="glass-effect flex flex-col hover:border-primary/50 transition-colors duration-300">
                     <CardHeader>
                      <div className="flex items-start gap-4">
                        <Avatar>
                          <AvatarImage src={t.companies.logo_url} alt={t.companies.name} />
                          <AvatarFallback>{t.companies.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-white">{t.name}</CardTitle>
                          <CardDescription className="text-gray-400">Organizado por {t.companies.name}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-grow flex flex-col justify-end">
                      <div className="text-sm text-gray-300 space-y-1 mb-4">
                        <p><strong>Modalidad:</strong> {t.modality}</p>
                        <p><strong>Categoría:</strong> {t.category}</p>
                      </div>
                      <Button asChild className="w-full mt-auto">
                          <Link to={`/${t.companies.slug}/t/${t.id}`}>
                            Ver Torneo <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Trophy className="mx-auto h-16 w-16 text-gray-500" />
                <h3 className="mt-4 text-xl font-semibold text-white">No se encontraron torneos</h3>
                <p className="mt-2 text-gray-400">Intenta con otro término de búsqueda.</p>
              </div>
            )
          ) : (
             <div className="text-center py-16">
                <Search className="mx-auto h-16 w-16 text-gray-500" />
                <h3 className="mt-4 text-xl font-semibold text-white">Comienza tu búsqueda</h3>
                <p className="mt-2 text-gray-400">Usa el campo de arriba para encontrar el torneo que buscas.</p>
              </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SearchTournamentPage;