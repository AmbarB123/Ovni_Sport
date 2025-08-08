import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Star, Zap } from 'lucide-react';
import PayPalPayment from '@/components/payments/PayPalPayment';

const plans = [
    {
        name: 'Premium',
        price: '49',
        features: [
            'Hasta 10 torneos',
            'Inscripciones online',
            'Soporte por email',
        ],
        icon: Star,
        color: 'text-blue-400',
        borderColor: 'border-blue-500/50',
    },
    {
        name: 'Gold',
        price: '99',
        features: [
            'Torneos ilimitados',
            'Reportes avanzados',
            'Soporte prioritario 24/7',
        ],
        icon: Zap,
        color: 'text-yellow-400',
        borderColor: 'border-yellow-500/50',
    }
];

const UpgradePlanModal = ({ isOpen, onClose, companyId, onPaymentSuccess }) => {
    const [selectedPlan, setSelectedPlan] = useState(null);

    const handleSelectPlan = (plan) => {
        setSelectedPlan(plan);
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl bg-slate-900/80 border-slate-700 text-white glassmorphism p-0">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    {!selectedPlan ? (
                        <>
                            <DialogHeader className="p-6">
                                <DialogTitle className="text-3xl font-bold text-center">¡Sube de Nivel!</DialogTitle>
                                <DialogDescription className="text-lg text-slate-400 text-center">
                                    Elige un plan para desbloquear la creación de torneos y más funciones.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {plans.map((plan) => (
                                    <Card
                                        key={plan.name}
                                        className={`bg-slate-800/50 border-2 ${plan.borderColor} transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20 cursor-pointer`}
                                        onClick={() => handleSelectPlan(plan)}
                                    >
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <CardTitle className={`flex items-center gap-2 text-2xl ${plan.color}`}>
                                                    <plan.icon /> {plan.name}
                                                </CardTitle>
                                                <div className="text-4xl font-bold text-white">${plan.price}<span className="text-base font-normal text-slate-400">/mes</span></div>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-2 text-slate-300">
                                                {plan.features.map(feat => (
                                                    <li key={feat} className="flex items-center gap-2">
                                                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                                                        <span>{feat}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <Button className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground">Seleccionar Plan</Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="p-8">
                            <Button onClick={() => setSelectedPlan(null)} variant="ghost" className="mb-4">
                                &larr; Volver a los planes
                            </Button>
                            <h2 className="text-3xl font-bold text-center mb-2">Confirmar Pago</h2>
                            <p className="text-center text-slate-400 mb-6">
                                Estás a un paso de activar el plan <span className={`font-bold ${selectedPlan.color}`}>{selectedPlan.name}</span> por ${selectedPlan.price}/mes.
                            </p>
                            <div className="max-w-md mx-auto">
                               <PayPalPayment 
                                 plan={selectedPlan} 
                                 companyId={companyId}
                                 onSuccess={onPaymentSuccess} 
                                />
                            </div>
                        </div>
                    )}
                </motion.div>
            </DialogContent>
        </Dialog>
    );
};

export default UpgradePlanModal;