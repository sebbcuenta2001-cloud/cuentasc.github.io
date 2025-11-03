import React from 'react';
import type { StreamingService, CartItem } from '../types';

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

interface AddServiceSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectService: (service: StreamingService) => void;
    allServices: StreamingService[];
    existingSubscriptions: CartItem[];
    customerName: string;
}

const AddServiceSelectionModal: React.FC<AddServiceSelectionModalProps> = ({ isOpen, onClose, onSelectService, allServices, existingSubscriptions, customerName }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative flex flex-col bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 w-full max-w-sm animate-fade-in-up"
                onClick={(e) => e.stopPropagation()}
            >
                 <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors" aria-label="Cerrar modal">
                    <CloseIcon />
                </button>

                <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2">Añadir Servicio a</h3>
                    <p className="text-cyan-300 font-semibold text-2xl mb-6 border-b border-slate-700 pb-4">{customerName}</p>

                    <div className="flex flex-col gap-4">
                        {allServices.map((service, index) => (
                            <button
                                key={`${service.name}-${index}`}
                                onClick={() => onSelectService(service)}
                                className={`w-full text-left p-4 rounded-lg flex items-center transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 border-2 ${service.accentColor} bg-slate-700/50 hover:bg-slate-700 ${service.accentColor.replace('border-','ring-')}`}
                                aria-label={`Seleccionar ${service.name}`}
                            >
                                <span className="text-white font-bold text-lg">{service.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddServiceSelectionModal;