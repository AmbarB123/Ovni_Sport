import React, { useState } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const PAYPAL_CLIENT_ID = "AX52pDF1AfUDsimvc3S4z5EvnjpvXwF065sZQJ4lE0fcp0p--ZxT3gGr4_l8caWvOV5lUAN0rfF2j-Rz";

const PayPalPayment = ({ plan, companyId, onSuccess }) => {
    const { toast } = useToast();
    const [isProcessing, setIsProcessing] = useState(false);

    const handleApprove = async (data, actions) => {
        setIsProcessing(true);
        try {
            const order = await actions.order.capture();
            
            if (order.status === 'COMPLETED') {
                const { error } = await supabase
                    .from('companies')
                    .update({ plan: plan.name.toLowerCase(), plan_status: 'active' })
                    .eq('id', companyId);

                if (error) {
                    throw new Error(error.message);
                }
                
                onSuccess();

            } else {
                 toast({
                    variant: "destructive",
                    title: "Pago Fallido",
                    description: "No pudimos completar el pago. Por favor, inténtalo de nuevo.",
                });
            }
        } catch (error) {
            console.error("PayPal Checkout Error", error);
            toast({
                variant: "destructive",
                title: "Error en el Pago",
                description: "Ocurrió un error al procesar tu pago. Contacta a soporte si el problema persiste.",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    if (!PAYPAL_CLIENT_ID || PAYPAL_CLIENT_ID === "YOUR_PAYPAL_CLIENT_ID") {
        return (
            <div className="text-center p-4 bg-yellow-900/20 border border-yellow-700 rounded-lg">
                <p className="text-yellow-300 font-semibold">Configuración de Pago Requerida</p>
                <p className="text-yellow-400 text-sm">El administrador necesita configurar el Client ID de PayPal para habilitar los pagos.</p>
            </div>
        )
    }

    return (
        <PayPalScriptProvider options={{ "client-id": PAYPAL_CLIENT_ID, currency: "USD" }}>
            {isProcessing ? (
                <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-300">Procesando pago...</p>
                </div>
            ) : (
                <PayPalButtons
                    style={{ layout: "vertical", color: "blue", shape: "rect", label: "pay" }}
                    createOrder={(data, actions) => {
                        return actions.order.create({
                            purchase_units: [{
                                description: `Suscripción al Plan ${plan.name} para TorneosPro`,
                                amount: {
                                    value: plan.price,
                                },
                            }],
                        });
                    }}
                    onApprove={handleApprove}
                    onError={(err) => {
                         console.error("PayPal Button Error", err);
                         toast({
                            variant: "destructive",
                            title: "Error de PayPal",
                            description: "No se pudo cargar el botón de pago. Refresca la página o inténtalo más tarde.",
                        });
                    }}
                />
            )}
        </PayPalScriptProvider>
    );
};

export default PayPalPayment;