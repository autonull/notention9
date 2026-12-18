import React, {type ReactNode, useCallback, useState} from 'react';
import {Toast} from '../ui/Toast';
import {ToastContext, type ToastMessage, type ToastOptions, type ToastType} from './ToastContext';

interface ToastProviderProps {
    children: ReactNode;
}

export function ToastProvider({children}: ToastProviderProps) {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToast = useCallback(
        (message: string, type: ToastType = 'info', duration: number = 3000, options: ToastOptions = {}) => {
            const id = crypto.randomUUID();
            setToasts((prev) => [...prev, {id, message, type, duration, ...options}]);
            return id;
        },
        []
    );

    return (
        <ToastContext.Provider value={{addToast, removeToast}}>
            {children}
            <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50 pointer-events-none">
                {toasts.map((toast) => (
                    <div key={toast.id} className="pointer-events-auto w-full max-w-sm">
                        <Toast
                            id={toast.id}
                            message={toast.message}
                            type={toast.type}
                            duration={toast.duration}
                            actions={toast.actions}
                            persistent={toast.persistent}
                            title={toast.title}
                            onClose={() => removeToast(toast.id)}
                        />
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
