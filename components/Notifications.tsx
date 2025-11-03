import React from 'react';
import type { CartItem } from '../types';

const WhatsAppIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.269.655 4.357 1.846 6.088l-1.011 3.697 3.844-1.004zm-1.181-5.553c-.27-.136-.942-.465-1.09-.517-.146-.052-.251-.081-.356.081-.105.162-.416.517-.51.618-.095.101-.189.117-.336.039-.147-.078-.619-.228-1.181-.732-.436-.379-.722-.849-.809-1.003-.085-.152-.004-.237.078-.317.071-.071.165-.184.249-.277.085-.094.111-.157.167-.262.055-.106.028-.198-.013-.277-.04-.08-.356-.856-.487-1.176-.13-.318-.261-.275-.356-.282l-.288-.004c-.104 0-.27.038-.414.181-.144.143-.549.531-.549 1.294s.561 1.503.64 1.618c.078.114 1.094 1.668 2.652 2.336.384.162.683.258.913.329.304.09.584.079.797.049.231-.034.706-.288.803-.563.096-.275.096-.508.068-.563-.028-.055-.094-.081-.19-.136z"/>
    </svg>
);

const NotificationItem: React.FC<{ item: CartItem }> = ({ item }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Compare dates only
    const renewalDate = new Date(item.renewalDate + 'T00:00:00');
    const diffTime = renewalDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    const getDaysText = () => {
        if (diffDays === 0) return { text: "Vence hoy", color: "text-red-400 font-semibold" };
        if (diffDays === 1) return { text: "Vence mañana", color: "text-yellow-400" };
        if (diffDays > 1) return { text: `Vence en ${diffDays} días`, color: "text-green-400" };
        if (diffDays === -1) return { text: "Venció ayer", color: "text-red-500 font-bold" };
        return { text: `Venció hace ${Math.abs(diffDays)} días`, color: "text-red-500 font-bold" };
    };

    const { text: daysText, color: daysColor } = getDaysText();

    const handleNotifyClick = () => {
        const cleanPhone = item.customerPhone.replace(/\D/g, '');
        const renewalDateFormatted = renewalDate.toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' });
        const price = item.prices[item.screens - 1].toLocaleString('es-AR');
        
        const message = `Hola ${item.customerName}, te escribo para recordarte que tu suscripción de ${item.name} (${item.screens} pantalla${item.screens > 1 ? 's' : ''}) por un valor de $${price} vence el día ${renewalDateFormatted}. ¡Gracias!`;
        const encodedMessage = encodeURIComponent(message);
        
        const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="bg-slate-700/50 p-4 rounded-lg mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-grow">
                <h4 className="font-bold text-white">{item.name}</h4>
                <p className="text-sm text-cyan-300 font-medium mt-1">{item.customerName}</p>
                <p className="text-xs text-slate-400">{item.customerPhone}</p>
                <p className={`text-sm mt-2 ${daysColor}`}>{daysText}</p>
            </div>
            <div className="mt-4 sm:mt-0 sm:ml-4 flex flex-col items-start sm:items-end">
                <p className="font-bold text-white">${item.prices[item.screens - 1].toLocaleString('es-AR')}</p>
                 <button 
                    onClick={handleNotifyClick}
                    className="mt-2 inline-flex items-center bg-green-500 text-white font-bold text-sm py-2 px-3 rounded-lg hover:bg-green-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75">
                    <WhatsAppIcon />
                    Notificar
                </button>
            </div>
        </div>
    );
};

interface NotificationsProps {
    clients: CartItem[];
}

const Notifications: React.FC<NotificationsProps> = ({ clients }) => {
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiringClients = clients
        .filter(client => {
            const renewalDate = new Date(client.renewalDate + 'T00:00:00');
            const diffTime = renewalDate.getTime() - today.getTime();
            const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 7; // show notifications for renewals in the next 7 days, today, or past due.
        })
        .sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());


    return (
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white border-b border-slate-600 pb-4 mb-4">Notificaciones de Vencimiento</h2>

            {expiringClients.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-slate-400">No hay vencimientos en los próximos 7 días.</p>
                    <p className="text-slate-500 text-sm">Todo está al día. ¡Buen trabajo!</p>
                </div>
            ) : (
                <div>
                    {expiringClients.map(item => (
                        <NotificationItem key={item.id} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
