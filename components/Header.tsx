import React from 'react';
import ProfileMenu from './ProfileMenu';

interface HeaderProps {
    cartItemCount: number;
    userRole: 'Admin' | 'Reseller' | null;
    onOpenPasswordModal: () => void;
    onLogout: () => void;
}

const CartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);


const Header: React.FC<HeaderProps> = ({ cartItemCount, userRole, onOpenPasswordModal, onLogout }) => {
    const roleText = userRole === 'Admin' ? 'Administrador' : 'Revendedor';
    
    return (
        <header className="bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 border-b border-slate-700">
                    <div className="flex items-center">
                        <h1 className="text-2xl font-bold text-white tracking-tight">
                            Gestor de Suscripciones
                        </h1>
                    </div>
                    <div className="flex items-center gap-6 text-slate-300">
                        <div className="flex items-center gap-2">
                           <UserIcon />
                           <span className="font-semibold text-white">{roleText}</span>
                        </div>
                         <div className="relative cursor-pointer">
                           <CartIcon/>
                           {cartItemCount > 0 && (
                                <span className="absolute -top-2 -right-2 flex items-center justify-center h-5 w-5 rounded-full bg-red-500 text-xs font-bold text-white">
                                    {cartItemCount}
                                </span>
                           )}
                        </div>
                        <ProfileMenu onOpenPasswordModal={onOpenPasswordModal} onLogout={onLogout} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
