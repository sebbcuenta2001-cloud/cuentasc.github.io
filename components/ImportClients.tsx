import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from '../firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { STREAMING_SERVICES } from '../constants';
import type { CartItem } from '../types';

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = (error) => reject(error);
    });
};

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
    </svg>
);

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2l4.45 1.113a1 1 0 01.444 1.83l-3.333 2.5.993 4.81a1 1 0 01-1.433 1.054L12 15.845l-4.267 2.654a1 1 0 01-1.433-1.054l.993-4.81-3.333-2.5a1 1 0 01.444-1.83L7.854 7.2.033 2.744A1 1 0 01.967 2H12z" clipRule="evenodd" />
    </svg>
);

const LoadingSpinner = () => (
    <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

interface ImportClientsProps {
    user: User;
}

const ImportClients: React.FC<ImportClientsProps> = ({ user }) => {
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
            setSuccessMessage(null);
        }
    };

    const handleImport = async () => {
        if (!file || !user.email) {
            setError("Por favor, selecciona un archivo PDF.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const base64Data = await fileToBase64(file);

            const pdfPart = {
                inlineData: {
                    mimeType: 'application/pdf',
                    data: base64Data,
                },
            };

            const responseSchema = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        nombreServicio: {
                            type: Type.STRING,
                            description: 'El nombre del servicio de streaming. Debe ser "Netflix", "Disney+", o "Prime Video".',
                        },
                        pantallas: {
                            type: Type.NUMBER,
                            description: 'El número de pantallas contratadas.',
                        },
                        nombreCliente: {
                            type: Type.STRING,
                            description: 'El nombre completo del cliente.',
                        },
                        celularCliente: {
                            type: Type.STRING,
                            description: 'El número de teléfono o celular del cliente.',
                        },
                        fechaRenovacion: {
                            type: Type.STRING,
                            description: 'La fecha de renovación en formato AAAA-MM-DD.',
                        },
                    },
                    required: ["nombreServicio", "pantallas", "nombreCliente", "celularCliente", "fechaRenovacion"]
                },
            };
            
            const prompt = 'Analiza el siguiente documento PDF. Extrae la información de cada cliente y su suscripción. Devuelve los datos en un formato JSON que se ajuste al esquema proporcionado. Asegúrate de que los nombres de los servicios coincidan exactamente con "Netflix", "Disney+", o "Prime Video".';

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: { parts: [{ text: prompt }, pdfPart] },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: responseSchema,
                },
            });
            
            const jsonStr = response.text.trim();
            const extractedData = JSON.parse(jsonStr) as {
                nombreServicio: string;
                pantallas: number;
                nombreCliente: string;
                celularCliente: string;
                fechaRenovacion: string;
            }[];

            if (!Array.isArray(extractedData)) {
                throw new Error("La respuesta del AI no fue una lista de clientes válida.");
            }

            const newClients: Omit<CartItem, 'id'>[] = [];
            for (let i = 0; i < extractedData.length; i++) {
                const clientData = extractedData[i];
                const service = STREAMING_SERVICES.find(s => s.name.toLowerCase() === clientData.nombreServicio.toLowerCase());

                if (!service) {
                    throw new Error(`Error procesando cliente ${i + 1}: El servicio "${clientData.nombreServicio}" no se reconoce.`);
                }
        
                const screens = Number(clientData.pantallas);
                if (isNaN(screens) || screens < 1 || screens > service.maxScreens) {
                    throw new Error(`Error procesando cliente ${i + 1} (${clientData.nombreCliente}): Número de pantallas inválido para ${service.name} (debe ser entre 1 y ${service.maxScreens}).`);
                }
                
                if (!clientData.nombreCliente || !clientData.celularCliente) {
                    throw new Error(`Error procesando cliente ${i + 1}: El nombre y el celular del cliente no pueden estar vacíos.`);
                }
        
                if (!/^\d{4}-\d{2}-\d{2}$/.test(clientData.fechaRenovacion)) {
                     throw new Error(`Error procesando cliente ${i + 1} (${clientData.nombreCliente}): El formato de la fecha de renovación debe ser AAAA-MM-DD.`);
                }
        
                const newItem: Omit<CartItem, 'id'> = {
                    ...service,
                    screens,
                    renewalDate: clientData.fechaRenovacion,
                    customerName: clientData.nombreCliente,
                    customerPhone: clientData.celularCliente,
                    resellerId: user.email, // Assign imported clients to the admin
                };
                newClients.push(newItem);
            }
            
            // Batch write to Firestore
            const batch = writeBatch(db);
            const subscriptionsCollection = collection(db, 'subscriptions');
            newClients.forEach(client => {
                const newSubRef = doc(subscriptionsCollection); // Firestore generates ID
                batch.set(newSubRef, client);
            });
            await batch.commit();

            setSuccessMessage(`${newClients.length} cliente(s) importado(s) con éxito.`);
            setFile(null);
            const fileInput = document.getElementById('pdf-importer') as HTMLInputElement;
            if (fileInput) fileInput.value = '';

        } catch (err) {
            console.error(err);
            if (err instanceof Error) {
                setError(`Error en la importación: ${err.message}`);
            }
            else { 
                setError("Ocurrió un error desconocido durante la importación. Revisa la consola para más detalles.");
            }
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white border-b border-slate-600 pb-4 mb-4">Importar Clientes con IA desde PDF</h2>
            <div className="space-y-4 text-slate-300">
                <p>Sube un archivo en formato <code className="bg-slate-900 text-cyan-400 px-1 py-0.5 rounded-md text-sm">.pdf</code>. La inteligencia artificial de Gemini analizará el documento y extraerá la información de los clientes para agregarlos a tu lista.</p>
                
                <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg">
                    <p className="font-semibold mb-2 text-slate-200">Consejos para un mejor resultado:</p>
                    <ul className="list-disc list-inside text-sm space-y-1 text-slate-400">
                        <li>Asegúrate de que el texto en el PDF sea claro y legible.</li>
                        <li>El documento puede ser una tabla, una lista o texto simple.</li>
                        <li>Incluye: nombre del cliente, celular, servicio (Netflix, Disney+, etc.), cantidad de pantallas y fecha de renovación.</li>
                    </ul>
                </div>
                
                <div className="pt-4 space-y-4">
                    <div>
                        <label htmlFor="pdf-importer" className="w-full text-center cursor-pointer bg-slate-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-slate-600 transition-colors duration-300 inline-flex items-center justify-center">
                            <UploadIcon />
                            {file ? `Archivo: ${file.name}` : 'Seleccionar archivo .pdf'}
                        </label>
                        <input id="pdf-importer" type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
                    </div>

                    {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md text-sm">{error}</p>}
                    {successMessage && <p className="text-green-400 bg-green-900/50 p-3 rounded-md text-sm">{successMessage}</p>}

                    <button
                        onClick={handleImport}
                        disabled={!file || isLoading}
                        className="w-full bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-cyan-600 transition-colors duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:transform-none disabled:hover:bg-slate-600 inline-flex items-center justify-center"
                    >
                        {isLoading ? (
                            <>
                                <LoadingSpinner />
                                Analizando PDF...
                            </>
                        ) : (
                            <>
                                <SparklesIcon />
                                Importar Clientes
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportClients;