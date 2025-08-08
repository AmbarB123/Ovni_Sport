import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

const VerifyOtpForm = ({ verificationData, onVerificationSuccess, onBackToLogin }) => {
    const { toast } = useToast();
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const { email, phone, password } = verificationData;
        const token = otp;
        const type = phone ? 'sms' : 'email';
        
        // For testing purposes with email OTP
        if (email && !phone) {
             const { data, error } = await supabase.auth.verifyOtp({
                email,
                token,
                type: 'signup',
            });
            if (error) {
                toast({
                    variant: "destructive",
                    title: "Error de verificación",
                    description: error.message,
                });
            } else if (data.session) {
                toast({
                    title: "¡Verificación exitosa!",
                    description: "Has iniciado sesión correctamente.",
                });
                onVerificationSuccess();
            } else {
                 toast({
                    variant: "destructive",
                    title: "Verificación incompleta",
                    description: "No se pudo iniciar la sesión. Inténtalo de nuevo.",
                });
            }
        } else {
             toast({
                title: "Función no habilitada",
                description: "La verificación por SMS no está configurada para el entorno de prueba.",
            });
        }

        setLoading(false);
    };
    
    const handleTestSubmit = async () => {
      setLoading(true);
      const { email } = verificationData;

      // In a real app, you wouldn't do this. This is a workaround for the test environment.
      // We manually sign in the user because we can't get the OTP.
      // NOTE: This assumes the user was already created in the `signUp` call.
      const { data, error } = await supabase.auth.signInWithPassword({
          email: email,
          password: verificationData.password,
      });

      if (error) {
          toast({
              variant: "destructive",
              title: "Error de inicio de sesión de prueba",
              description: "No se pudo iniciar sesión. Verifica las credenciales.",
          });
      } else if (data.session) {
          toast({
              title: "¡Inicio de sesión de prueba exitoso!",
              description: "Has accedido sin verificación OTP.",
              className: "bg-blue-500 text-white"
          });
          onVerificationSuccess();
      }
      setLoading(false);
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    id="otp"
                    type="text"
                    placeholder="Introduce el código de 6 dígitos"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                />
                
                <p className="text-xs text-center text-slate-400">
                    Si te registraste con email, revisa tu bandeja de entrada. Para pruebas de SMS, usa el botón de abajo.
                </p>

                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Verificar y Continuar
                </Button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-700" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-slate-900 px-2 text-slate-500">
                        Solo para pruebas
                    </span>
                </div>
            </div>

            <Button onClick={handleTestSubmit} variant="outline" className="w-full border-blue-500 text-blue-400 hover:bg-blue-900/50 hover:text-blue-300" disabled={loading}>
                 {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                 Acceder sin SMS (Prueba)
            </Button>
            
            <p className="text-center text-sm">
                <button
                    type="button"
                    onClick={onBackToLogin}
                    className="font-semibold text-primary hover:text-primary/80"
                >
                    &larr; Volver a iniciar sesión
                </button>
            </p>
        </motion.div>
    );
};

export default VerifyOtpForm;