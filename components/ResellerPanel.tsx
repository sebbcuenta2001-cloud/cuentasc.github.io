import React from 'react';
import type { CartItem } from '../types';

// Read-only display for a single client subscription item
const ClientItemDisplay: React.FC<{ item: CartItem }> = ({ item }) => {
    return (
        <div className="bg-slate-700/50 p-4 rounded-lg">
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="font-bold text-white">{item.name}</h4>
                    <p className="text-sm text-slate-300 mt-2">{item.screens} pantalla{item.screens > 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                    <p className="font-bold text-white">${item.prices[item.screens - 1].toLocaleString('es-AR')}</p>
                    <p className="text-xs text-slate-400">/30 días</p>
                </div>
            </div>
            <div className="mt-4">
                <p className="text-xs text-slate-400">
                    Renueva el: <span className="font-medium text-slate-300">{new Date(item.renewalDate + 'T00:00:00').toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </p>
            </div>
        </div>
    );
};


interface ResellerPanelProps {
    clients: CartItem[];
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

// Group subscriptions by reseller
const groupSubscriptionsByReseller = (subscriptions: CartItem[]) => {
    return subscriptions.reduce<Record<string, { resellerId: string, subscriptions: CartItem[] }>>((acc, client) => {
        const key = client.resellerId;
        if (!acc[key]) {
            acc[key] = { resellerId: client.resellerId, subscriptions: [] };
        }
        acc[key].subscriptions.push(client);
        return acc;
    }, {});
};

// Read-only view for a customer's list of subscriptions
const CustomerListView: React.FC<{ subscriptions: CartItem[] }> = ({ subscriptions }) => {
    const clientsByCustomer = groupSubscriptionsByCustomer(subscriptions);

    return (
        <div className="space-y-6">
            {Object.values(clientsByCustomer).map(customer => (
                <div key={customer.phone} className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
                    <div className="border-b border-slate-700 pb-3 mb-3">
                        <h3 className="font-bold text-lg text-white">{customer.name}</h3>
                        <p className="text-sm text-cyan-300">{customer.phone}</p>
                    </div>
                    <div className="space-y-3">
                        {customer.subscriptions.map(item => (
                                <ClientItemDisplay key={item.id} item={item} />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};


const ResellerPanel: React.FC<ResellerPanelProps> = ({ clients }) => {
    const clientsByReseller = groupSubscriptionsByReseller(clients);

    return (
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white border-b border-slate-600 pb-4 mb-4">Ventas de Revendedores</h2>

            {clients.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-slate-400">Aún no hay ventas de revendedores.</p>
                </div>
            ) : (
                 <div className="space-y-8">
                    {Object.values(clientsByReseller).map(resellerData => {
                        const totalResellerIncome = resellerData.subscriptions.reduce((sum, item) => sum + (item.prices[item.screens - 1]), 0);
                        return (
                            <div key={resellerData.resellerId} className="bg-slate-900/50 p-4 rounded-xl border border-slate-700">
                                <div className="border-b border-slate-700 pb-3 mb-3 flex justify-between items-baseline">
                                    <h3 className="font-bold text-xl text-cyan-300">{resellerData.resellerId}</h3>
                                    <div className="text-right">
                                        <p className="font-bold text-lg text-white">${totalResellerIncome.toLocaleString('es-AR')}</p>
                                        <p className="text-xs text-slate-400">Ingreso Mensual</p>
                                    </div>
                                </div>
                                <CustomerListView 
                                    subscriptions={resellerData.subscriptions}
                                />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ResellerPanel;
