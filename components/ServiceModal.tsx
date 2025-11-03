import React, { useState, useEffect } from 'react';
import type { StreamingService } from '../types';

interface ServiceModalProps {
    service: StreamingService;
    initialData?: {
        name: string;
        phone: string;
    };
    onAddToCart: (service: StreamingService, screens: number, customerName: string, customerPhone: string, options: { bypassClientExistsCheck?: boolean }) => void;
    onClose: () => void;
}

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

const MinusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const CartPlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
        <path fillRule="evenodd" d="M14 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1V6a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);


const ServiceModal: React.FC<ServiceModalProps> = ({ service, initialData, onAddToCart, onClose }) => {
    const [screens, setScreens] = useState(1);
    const [customerName, setCustomerName] = useState(initialData?.name || '');
    const [customerPhone, setCustomerPhone] = useState(initialData?.phone || '');

    useEffect(() => {
        setCustomerName(initialData?.name || '');
        setCustomerPhone(initialData?.phone || '');
    }, [initialData]);

    const handleIncrement = () => {
        setScreens(prev => Math.min(prev + 1, service.maxScreens));
    };

    const handleDecrement = () => {
        setScreens(prev => Math.max(1, prev - 1));
    };

    const handleAddToCartClick = () => {
        if (isButtonDisabled) return;
        onAddToCart(service, screens, customerName, customerPhone, { bypassClientExistsCheck: !!initialData });
    };
    
    const isButtonDisabled = !customerName || !customerPhone;

    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className={`relative flex flex-col bg-slate-800 rounded-xl overflow-hidden shadow-lg border-t-4 ${service.accentColor} w-full max-w-md animate-fade-in-up`}
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors" aria-label="Cerrar modal">
                    <CloseIcon />
                </button>
                <div className={`p-6 flex flex-col items-center justify-center`}>
                    <div className="w-full max-w-xs space-y-3 mt-8">
                        <input
                            type="text"
                            placeholder="Nombre del Cliente"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            readOnly={!!initialData}
                            className="w-full bg-black/20 text-white placeholder-white/60 border border-white/30 rounded-md p-2 text-sm focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none transition-all read-only:bg-slate-700 read-only:cursor-not-allowed"
                        />
                        <input
                            type="tel"
                            placeholder="Celular del Cliente"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            readOnly={!!initialData}
                            className="w-full bg-black/20 text-white placeholder-white/60 border border-white/30 rounded-md p-2 text-sm focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none transition-all read-only:bg-slate-700 read-only:cursor-not-allowed"
                        />
                    </div>
                </div>
                <div className="p-6 pt-0 flex-grow flex flex-col">
                    <h3 className="text-2xl font-bold text-white mb-2 text-center">{service.name}</h3>
                    <p className="text-slate-400 mb-4 flex-grow text-center">{service.description}</p>
                    
                    <div className="mb-4">
                        <p className="text-sm font-medium text-slate-300 text-center">Precio (1 pantalla): <span className="font-bold text-cyan-400">${service.prices[0].toLocaleString('es-AR')}/mes</span></p>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-300 mb-2 text-center">Número de Pantallas (Máx: {service.maxScreens})</label>
                        <div className="flex items-center justify-center space-x-4">
                            <button onClick={handleDecrement} className="p-2 rounded-full bg-slate-700 text-white hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={screens <= 1}>
                                <MinusIcon />
                            </button>
                            <span className="text-2xl font-bold text-white w-12 text-center">{screens}</span>
                            <button onClick={handleIncrement} className="p-2 rounded-full bg-slate-700 text-white hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={screens >= service.maxScreens}>
                                <PlusIcon />
                            </button>
                        </div>
                    </div>

                    <div className="mt-auto">
                        <button 
                            onClick={handleAddToCartClick} 
                            disabled={isButtonDisabled}
                            className="w-full bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-cyan-600 transition-colors duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:transform-none disabled:hover:bg-slate-600 inline-flex items-center justify-center"
                        >
                            <CartPlusIcon />
                            Añadir al Plan - ${service.prices[screens - 1].toLocaleString('es-AR')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceModal;