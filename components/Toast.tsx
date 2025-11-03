import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  ctaText: string;
  onCtaClick: () => void;
  onClose: () => void;
}

const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const CloseIconToast = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const Toast: React.FC<ToastProps> = ({ message, ctaText, onCtaClick, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 6000); // Auto-dismiss after 6 seconds

        return () => {
            clearTimeout(timer);
        };
    }, [onClose]);

    return (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-md p-4 z-[100] animate-fade-in-up">
            <div className="bg-slate-700 border border-cyan-500 text-white rounded-lg shadow-lg flex items-center p-4">
                <div className="flex-shrink-0">
                    <InfoIcon />
                </div>
                <div className="flex-grow mx-3">
                    <p className="font-semibold text-sm">{message}</p>
                </div>
                <button 
                    onClick={onCtaClick}
                    className="text-sm font-bold text-cyan-300 hover:text-cyan-100 whitespace-nowrap px-3 py-1 rounded-md hover:bg-slate-600 transition-colors"
                >
                    {ctaText}
                </button>
                <button onClick={onClose} className="ml-2 p-1 rounded-full hover:bg-slate-600 transition-colors flex-shrink-0">
                    <CloseIconToast />
                </button>
            </div>
        </div>
    );
};

export default Toast;