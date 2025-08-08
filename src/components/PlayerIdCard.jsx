import React from 'react';
import QRCode from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Download, Trophy, Users } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const PlayerIdCard = ({ player, team, tournament }) => {
  const cardRef = React.useRef();
  const publicPlayerUrl = `${window.location.origin}/player-card?document_id=${player.document_id}`;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { 
        backgroundColor: null,
        scale: 3 
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
    });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save(`carnet-${player.document_id}.pdf`);
  };

  return (
    <DialogContent className="glass-effect sm:max-w-[380px] text-white p-0 border-primary/50">
      <div ref={cardRef} className="bg-gradient-to-br from-gray-800 via-slate-900 to-blue-900 p-6 rounded-t-lg">
        <DialogHeader className="text-center mb-4">
          <DialogTitle className="text-2xl">Carnet del Jugador</DialogTitle>
        </DialogHeader>
        <div className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-3 border-4 border-primary">
            <AvatarImage src={player.photo_url} alt={player.name} />
            <AvatarFallback>{player.name ? player.name.charAt(0) : 'P'}</AvatarFallback>
          </Avatar>
          <h3 className="font-bold text-xl">{player.name}</h3>
          <p className="text-gray-400 text-sm">ID: {player.document_id}</p>
          
          <div className="my-4 border-t border-b border-white/10 py-3">
            <p className="font-semibold text-lg flex items-center justify-center gap-2"><Users className="w-5 h-5 text-primary" /> {team.name}</p>
            <p className="text-xs text-gray-400 flex items-center justify-center gap-2 mt-1"><Trophy className="w-4 h-4 text-primary/80" /> {tournament.name}</p>
          </div>

          <div className="bg-white p-2 rounded-md inline-block">
            <QRCode value={publicPlayerUrl} size={128} />
          </div>
          <p className="text-xs text-gray-500 mt-2">Escanea para ver todos los detalles</p>
        </div>
      </div>
      <div className="p-6 pt-0 bg-slate-900/50 rounded-b-lg">
        <Button onClick={handleDownload} className="w-full bg-primary/80 hover:bg-primary">
            <Download className="w-4 h-4 mr-2" /> Descargar Carnet
        </Button>
      </div>
    </DialogContent>
  );
};

export default PlayerIdCard;