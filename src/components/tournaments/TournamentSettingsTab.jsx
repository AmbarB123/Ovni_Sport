import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import EditTournamentForm from './EditTournamentForm';

const TournamentSettingsTab = ({ tournament, onTournamentUpdated }) => {
    return (
        <Card className="glass-effect">
            <CardHeader>
                <CardTitle className="text-white">Configuración del Torneo</CardTitle>
                <CardDescription className="text-gray-400">
                    Modifica los detalles generales y las reglas de tu torneo.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <EditTournamentForm tournament={tournament} onTournamentUpdated={onTournamentUpdated} />
            </CardContent>
        </Card>
    );
};

export default TournamentSettingsTab;