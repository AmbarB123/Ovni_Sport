import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Palette, Upload, Save } from 'lucide-react';

const SettingsPage = ({ company, onCompanyUpdate }) => {
  const { toast } = useToast();
  const [companyName, setCompanyName] = useState(company.name);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(company.logo_url);
  const [primaryColor, setPrimaryColor] = useState(company.primary_color || '#10b981');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async () => {
    setIsLoading(true);
    let logoUrl = company.logo_url;

    if (logoFile) {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${company.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(filePath, logoFile);

      if (uploadError) {
        toast({
          title: 'Error al subir el logo',
          description: uploadError.message,
          variant: 'destructive',
        });
        setIsLoading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('company-logos')
        .getPublicUrl(filePath);
      
      logoUrl = urlData.publicUrl;
    }

    const updates = {
      name: companyName,
      logo_url: logoUrl,
      primary_color: primaryColor,
    };

    const { error: updateError } = await supabase
      .from('companies')
      .update(updates)
      .eq('id', company.id);

    if (updateError) {
      toast({
        title: 'Error al guardar los cambios',
        description: updateError.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: '¡Éxito!',
        description: 'La configuración de tu empresa ha sido actualizada.',
      });
      onCompanyUpdate();
    }

    setIsLoading(false);
  };

  return (
    <motion.div
      key="settings-content"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-bold text-white">Configuración y Personalización</h2>
        <p className="text-gray-400 mt-1">Personaliza la apariencia y la información de tu empresa.</p>
      </div>

      <Card className="glass-effect border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2"><Building2 className="w-5 h-5 text-emerald-400" />Información de la Empresa</CardTitle>
          <CardDescription className="text-gray-400">Actualiza el nombre público de tu empresa.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="companyName" className="text-white font-medium">Nombre de la Empresa</Label>
            <Input
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="max-w-md"
              placeholder="El nombre de tu liga o empresa"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-effect border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2"><Palette className="w-5 h-5 text-blue-400" />Personalización de Marca</CardTitle>
          <CardDescription className="text-gray-400">Sube tu logo y elige los colores de tu marca.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <Label className="text-white font-medium">Logo de la Empresa</Label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-lg bg-slate-800 border-2 border-dashed border-gray-600 flex items-center justify-center">
                {logoPreview ? (
                  <img-replace src={logoPreview} alt="Vista previa del logo" className="w-full h-full object-contain rounded-md" />
                ) : (
                  <Upload className="w-8 h-8 text-gray-500" />
                )}
              </div>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="text-white bg-white/5 border-white/20 hover:bg-white/10"
              >
                <Upload className="w-4 h-4 mr-2" />
                Subir Logo
              </Button>
              <Input
                type="file"
                ref={fileInputRef}
                onChange={handleLogoChange}
                className="hidden"
                accept="image/png, image/jpeg, image/svg+xml"
              />
            </div>
            <p className="text-xs text-gray-500">Recomendado: PNG o SVG transparente, 256x256px.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="primaryColor" className="text-white font-medium">Color Principal</Label>
            <div className="relative max-w-xs">
              <Input
                id="primaryColor"
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="pl-12"
              />
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 p-0 m-0 bg-transparent border-none cursor-pointer"
                style={{ appearance: 'none', WebkitAppearance: 'none' }}
              />
            </div>
            <p className="text-xs text-gray-500">Este color se usará en botones y elementos destacados.</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleSaveChanges}
          disabled={isLoading}
          className="btn-primary h-12 px-8 text-lg"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Guardando...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Save className="w-5 h-5" />
              Guardar Cambios
            </div>
          )}
        </Button>
      </div>
    </motion.div>
  );
};

export default SettingsPage;