import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const CreateCompanyForm = ({ onCompanyCreated }) => {
  const { user } = useAuth();
  const [companyName, setCompanyName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user?.user_metadata?.full_name) {
      setCompanyName(`${user.user_metadata.full_name}'s Company`);
    }
  }, [user]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!companyName.trim()) {
      toast({
        title: "Error",
        description: "El nombre de la empresa es requerido",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    const slug = companyName.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

    const { data: newCompany, error } = await supabase
      .from('companies')
      .insert({
        owner_id: user.id,
        name: companyName,
        slug: slug
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Error al crear la empresa",
        description: error.message || "No se pudo crear la empresa. Es posible que el nombre ya esté en uso.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "¡Empresa creada!",
        description: "Bienvenido a tu nuevo panel de control.",
      });
      onCompanyCreated(newCompany);
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-2"
      >
        <Label htmlFor="companyName" className="text-white font-medium">
          Nombre de tu Empresa
        </Label>
        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            id="companyName"
            name="companyName"
            type="text"
            placeholder="Ej: Liga Deportiva del Sol"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="pl-12"
            required
          />
        </div>
        <p className="text-xs text-gray-400 pt-2">Puedes cambiar esto más tarde.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 btn-primary text-white font-semibold text-lg relative overflow-hidden group"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Creando...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              Continuar
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          )}
        </Button>
      </motion.div>
    </form>
  );
};

export default CreateCompanyForm;