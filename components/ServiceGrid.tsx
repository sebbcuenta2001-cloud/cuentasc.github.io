import React from 'react';
import type { StreamingService } from '../types';

interface ServiceGridProps {
    services: StreamingService[];
    onSelect: (service: StreamingService) => void;
}

const ServiceGrid: React.FC<ServiceGridProps> = ({ services, onSelect }) => {
    return (
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white border-b border-slate-600 pb-4 mb-6">Selecciona un Servicio</h2>
            <div className="flex flex-col gap-4">
                {services.map(service => (
                    <button
                        key={service.name}
                        onClick={() => onSelect(service)}
                        className={`w-full text-left p-4 rounded-lg flex items-center transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 border-2 ${service.accentColor} bg-slate-700/50 hover:bg-slate-700 ${service.accentColor.replace('border-','ring-')}`}
                        aria-label={`Seleccionar ${service.name}`}
                    >
                         <span className="text-white font-bold text-lg">{service.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ServiceGrid;