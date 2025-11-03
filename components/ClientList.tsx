import React from 'react';
import type { CartItem } from '../types';

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

const MinusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const AddServiceIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM4 3a1 1 0 00-1 1v1a1 1 0 102 0V4a1 1 0 00-1-1zM2 9a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1zM16 3a1 1 0 00-1 1v1a1 1 0 102 0V4a1 1 0 00-1-1zM18 9a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1zM10 16a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1zM4 15a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1zM2 9a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1zM16 15a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1z" />
        <path fillRule="evenodd" d="M5 6a1 1 0 00-1 1v8a1 1 0 001 1h10a1 1 0 001-1V7a1 1 0 00-1-1H5zm4 1a1 1 0 00-1 1v1H7a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);


interface ClientItemDisplayProps {
    item: CartItem; 
    onRemove: (id: string) => void;
    onUpdate: (id: string, updates: Partial<Pick<CartItem, 'screens'>>) => void;
}

const ClientItemDisplay: React.FC<ClientItemDisplayProps> = ({ item, onRemove, onUpdate }) => {
    
    const handleIncrement = () => {
        const newScreens = Math.min(item.screens + 1, item.maxScreens);
        onUpdate(item.id, { screens: newScreens });
    };

    const handleDecrement = () => {
        const newScreens = Math.max(1, item.screens - 1);
        onUpdate(item.id, { screens: newScreens });
    };

    return (
        <div className="bg-slate-700/50 p-4 rounded-lg">
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="font-bold text-white">{item.name}</h4>
                    <div className="flex items-center space-x-2 mt-2">
                        <p className="text-sm text-slate-300">Pantallas:</p>
                        <button onClick={handleDecrement} className="p-1 rounded-full bg-slate-600 text-white hover:bg-slate-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={item.screens <= 1}>
                            <MinusIcon />
                        </button>
                        <span className="font-bold text-white w-4 text-center">{item.screens}</span>
                        <button onClick={handleIncrement} className="p-1 rounded-full bg-slate-600 text-white hover:bg-slate-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={item.screens >= item.maxScreens}>
                            <PlusIcon />
                        </button>
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-white">${item.prices[item.screens - 1].toLocaleString('es-AR')}</p>
                    <p className="text-xs text-slate-400">/30 días</p>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                    Renueva el: <span className="font-medium text-slate-300">{new Date(item.renewalDate + 'T00:00:00').toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </p>
                <button onClick={() => onRemove(item.id)} className="p-2 rounded-full text-slate-400 hover:bg-red-500 hover:text-white transition-colors">
                    <TrashIcon />
                </button>
            </div>
        </div>
    );
};

interface ClientListProps {
    clients: CartItem[];
    userRole: 'Admin' | 'Reseller' | null;
    onRemoveClient: (clientId: string) => void;
    onUpdateClient: (clientId: string, updates: Partial<Pick<CartItem, 'screens'>>) => void;
    onAddService: (customerData: { name: string, phone: string, subscriptions: CartItem[] }) => void;
}

// Group subscriptions by customer
const groupSubscriptionsByCustomer = (subscriptions: CartItem[]) => {
    return subscriptions.reduce<Record<string, { name: string, phone: string, subscriptions: CartItem[] }>>((acc, client) => {
        const key = client.customerPhone; 
        if (!acc[key]) {
            acc[key] = { name: client.customerName, phone: client.customerPhone, subscriptions: [] };
        }
        acc[key].subscriptions.push(client);
        return acc;
    }, {});
};


const ClientList: React.FC<ClientListProps> = ({ clients, userRole, onRemoveClient, onUpdateClient, onAddService }) => {
    const total = clients.reduce((sum, item) => sum + (item.prices[item.screens - 1]), 0);
    const clientsByCustomer = groupSubscriptionsByCustomer(clients);
    
    const title = userRole === 'Admin' ? 'Mis Clientes (Admin)' : 'Mis Clientes';
    
    return (
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white border-b border-slate-600 pb-4 mb-4">{title}</h2>

            {clients.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-slate-400">No hay suscripciones activas.</p>
                    <p className="text-slate-500 text-sm">Añade un plan y presiona "Guardar Suscripciones" para verlas aquí.</p>
                </div>
            ) : (
                <>
                    <div className="space-y-6">
                        {Object.values(clientsByCustomer).map(customer => (
                            <div key={customer.phone} className="bg-slate-900/50 p-4 rounded-xl border border-slate-700">
                                <div className="border-b border-slate-700 pb-3 mb-3">
                                    <h3 className="font-bold text-lg text-white">{customer.name}</h3>
                                    <p className="text-sm text-cyan-300">{customer.phone}</p>
                                </div>
                                <div className="space-y-3">
                                    {customer.subscriptions.map(item => (
                                            <ClientItemDisplay key={item.id} item={item} onRemove={onRemoveClient} onUpdate={onUpdateClient} />
                                    ))}
                                </div>
                                <div className="mt-4">
                                        <button 
                                        onClick={() => onAddService(customer)}
                                        className="w-full bg-cyan-600/50 text-cyan-200 font-bold text-sm py-2 px-3 rounded-lg hover:bg-cyan-600/80 transition-colors duration-300 inline-flex items-center justify-center border border-cyan-500/50"
                                        >
                                        <AddServiceIcon />
                                        Añadir Otro Servicio
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                     <div className="border-t border-slate-600 pt-4 mt-6 space-y-2">
                         <div className="flex justify-between text-lg font-bold text-white">
                            <span>Ingreso Mensual Total</span>
                            <span>${total.toLocaleString('es-AR')}</span>
                         </div>
                         <p className="text-xs text-slate-400 text-right">Basado en las suscripciones activas</p>
                    </div>
                </>
            )}
        </div>
    );
};

export default ClientList;
