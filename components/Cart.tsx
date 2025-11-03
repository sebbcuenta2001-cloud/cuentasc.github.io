import React from 'react';
import type { CartItem } from '../types';

interface CartProps {
    items: CartItem[];
    onUpdateItem: (itemId: string, updates: Partial<Pick<CartItem, 'renewalDate'>>) => void;
    onRemoveItem: (itemId: string) => void;
    onAddClient: () => void;
}

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
);


const CartItemDisplay: React.FC<{ item: CartItem; onUpdate: CartProps['onUpdateItem']; onRemove: CartProps['onRemoveItem'] }> = ({ item, onUpdate, onRemove }) => {
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onUpdate(item.id, { renewalDate: e.target.value });
    };

    return (
        <div className="bg-slate-700/50 p-4 rounded-lg mb-4">
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="font-bold text-white">{item.name}</h4>
                    <p className="text-sm text-cyan-300 font-medium mt-1">{item.customerName}</p>
                    <p className="text-xs text-slate-400">{item.customerPhone}</p>
                    <p className="text-sm text-slate-300 mt-2">{item.screens} pantalla{item.screens > 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                    <p className="font-bold text-white">${item.prices[item.screens - 1].toLocaleString('es-AR')}</p>
                    <p className="text-xs text-slate-400">/30 días</p>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
                <div>
                    <label htmlFor={`renewal-${item.id}`} className="block text-xs font-medium text-slate-400 mb-1">Fecha de Renovación</label>
                    <input
                        type="date"
                        id={`renewal-${item.id}`}
                        value={item.renewalDate}
                        onChange={handleDateChange}
                        className="bg-slate-800 border border-slate-600 text-white text-sm rounded-md focus:ring-cyan-500 focus:border-cyan-500 block w-full p-1.5"
                    />
                </div>
                <button onClick={() => onRemove(item.id)} className="p-2 rounded-full text-slate-400 hover:bg-red-500 hover:text-white transition-colors">
                    <TrashIcon />
                </button>
            </div>
        </div>
    );
};

const Cart: React.FC<CartProps> = ({ items, onUpdateItem, onRemoveItem, onAddClient }) => {
    const total = items.reduce((sum, item) => sum + (item.prices[item.screens - 1]), 0);

    return (
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white border-b border-slate-600 pb-4 mb-4">Tu Plan de Suscripción</h2>

            {items.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-slate-400">Tu plan está vacío.</p>
                    <p className="text-slate-500 text-sm">Añade un servicio para empezar.</p>
                </div>
            ) : (
                <>
                    <div>
                        {items.map(item => (
                            <CartItemDisplay key={item.id} item={item} onUpdate={onUpdateItem} onRemove={onRemoveItem} />
                        ))}
                    </div>
                    <div className="border-t border-slate-600 pt-4 mt-4 space-y-2">
                         <div className="flex justify-between text-lg font-bold text-white">
                            <span>Costo Mensual Total</span>
                            <span>${total.toLocaleString('es-AR')}</span>
                         </div>
                         <p className="text-xs text-slate-400 text-right">Facturado cada 30 días</p>
                    </div>
                    <button 
                        onClick={onAddClient}
                        disabled={items.length === 0}
                        className="w-full mt-6 bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-colors duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:transform-none disabled:hover:bg-slate-600 inline-flex items-center justify-center">
                        <SaveIcon />
                        Guardar Suscripciones
                    </button>
                </>
            )}
        </div>
    );
};

export default Cart;