import {createContext} from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastAction {
    label: string;
    onClick: () => void;
}

export interface ToastOptions {
    actions?: ToastAction[];
    persistent?: boolean;
    title?: string;
}

export interface ToastMessage {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    actions?: ToastAction[];
    persistent?: boolean;
    title?: string;
}

interface ToastContextType {
    addToast: (message: string, type?: ToastType, duration?: number, options?: ToastOptions) => string;
    removeToast: (id: string) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);
