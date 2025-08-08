import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const ReportDetailPage = ({ title, description, children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link to="/reports" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
            <ArrowLeft className="w-5 h-5" /> Volver a Reportes
          </Link>
          <h1 className="text-4xl font-bold">{title}</h1>
          <p className="text-gray-400 mt-2">{description}</p>
        </div>
        <div className="glass-effect p-6 rounded-2xl">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ReportDetailPage;