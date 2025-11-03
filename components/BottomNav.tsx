import React, { useMemo } from 'react';

// New outline icons with a consistent, modern style inspired by the image
const HomeIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a.75.75 0 011.06 0l8.955 8.955M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H18.375c.621 0 1.125-.504 1.125-1.125V9.75" />
    </svg>
);

const BriefcaseIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 6V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v1" />
    </svg>
);

const ResultsIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const ProfileIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
);


type ViewType = 'services' | 'clients' | 'notifications' | 'resellers';

interface NavItem {
    view: ViewType;
    label: string;
    icon: React.FC<{ className?: string }>;
    adminOnly?: boolean;
}

interface BottomNavProps {
    activeView: ViewType;
    onViewChange: (view: ViewType) => void;
    notificationCount: number;
    userRole: 'Admin' | 'Reseller' | null;
}

const NAV_ITEMS: NavItem[] = [
    { view: 'services', label: 'Servicios', icon: HomeIcon },
    { view: 'clients', label: 'Clientes', icon: BriefcaseIcon },
    { view: 'notifications', label: 'Alertas', icon: ResultsIcon },
    { view: 'resellers', label: 'Vendedores', icon: ProfileIcon, adminOnly: true },
];

const BottomNav: React.FC<BottomNavProps> = ({ activeView, onViewChange, notificationCount, userRole }) => {
    
    const visibleNavItems = useMemo(() => 
        NAV_ITEMS.filter(item => !item.adminOnly || userRole === 'Admin'),
        [userRole]
    );

    return (
        <nav className="fixed bottom-0 left-0 right-0 h-24 flex justify-center z-50 pointer-events-none">
             <div 
                className="bg-white/95 backdrop-blur-sm shadow-2xl rounded-3xl flex items-center justify-around gap-2 p-2 pointer-events-auto self-end mb-4"
             >
                {visibleNavItems.map((item) => {
                    const isActive = activeView === item.view;
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.view}
                            onClick={() => onViewChange(item.view)}
                            className="flex flex-col items-center justify-center w-20 h-14 rounded-2xl"
                            aria-pressed={isActive}
                        >
                            {/* Icon container */}
                            <div className={`relative flex items-center justify-center w-14 h-14 transition-transform duration-300 ease-out ${isActive ? '-translate-y-5' : 'translate-y-0'}`}>
                                {/* Background circle - fades in/out and scales */}
                                <div className={`absolute inset-0 bg-blue-600 rounded-full shadow-lg transition-all duration-300 ease-out ${isActive ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}></div>
                                
                                {/* Icon itself - always relative to the container */}
                                <div className="relative z-10">
                                    <Icon className={`h-6 w-6 transition-colors duration-300 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                                    {item.view === 'notifications' && notificationCount > 0 && (
                                        <span className={`absolute -top-1 -right-2 flex items-center justify-center h-4 w-4 rounded-full bg-red-500 text-xs font-bold text-white ring-2 ${isActive ? 'ring-blue-600' : 'ring-transparent'} transition-shadow`}>
                                            {notificationCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                            
                            {/* Text label */}
                            <span className={`text-xs mt-1 transition-all duration-300 ${isActive ? 'text-blue-600 font-bold' : 'text-slate-500'}`}>
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};

export default BottomNav;
