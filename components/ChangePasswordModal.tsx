import React, { useState } from 'react';

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const LoadingSpinner = () => (
    <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


interface ChangePasswordModalProps {
    userEmail: string;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ userEmail, onClose, onConfirm }) => {
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const [error, setError] = useState('');

    const handleConfirm = async () => {
        setStatus('sending');
        setError('');
        try {
            await onConfirm();
            setStatus('sent');
        } catch (err) {
            setStatus('error');
            setError('No se pudo enviar el email. Inténtalo de nuevo más tarde.');
            console.error(err);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative flex flex-col bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 w-full max-w-md animate-fade-in-up"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-white">Cambiar Contraseña</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors" aria-label="Cerrar modal">
                        <CloseIcon />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {status !== 'sent' && (
                         <p className="text-slate-300">
                            Se enviará un correo electrónico a <strong className="text-cyan-400">{userEmail}</strong> con un enlace para que puedas reestablecer tu contraseña.
                        </p>
                    )}
                   
                    {status === 'sent' && (
                        <div className="bg-green-900/50 border border-green-500 text-green-300 p-4 rounded-lg text-center">
                            <h4 className="font-bold text-lg">¡Email Enviado!</h4>
                            <p className="text-sm">Revisa tu bandeja de entrada (y la carpeta de spam) para continuar.</p>
                        </div>
                    )}

                    {status === 'error' && (
                        <p className="text-red-400 bg-red-900/50 p-3 rounded-md text-sm text-center">{error}</p>
                    )}

                </div>

                <div className="p-6 bg-slate-900/50 border-t border-slate-700 flex justify-end gap-4">
                    <button 
                        onClick={onClose}
                        className="bg-slate-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                        {status === 'sent' ? 'Cerrar' : 'Cancelar'}
                    </button>
                    {status !== 'sent' && (
                        <button
                            onClick={handleConfirm}
                            disabled={status === 'sending'}
                            className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed inline-flex items-center justify-center"
                        >
                            {status === 'sending' ? <><LoadingSpinner /> Enviando...</> : 'Enviar Email'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChangePasswordModal;
