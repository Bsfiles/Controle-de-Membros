import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Toast as ToastType } from '../types';
import Toast from '../components/Toast';

interface ToastContextType {
    addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<ToastType[]>([]);

    const addToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
        const id = Date.now();
        setToasts(prevToasts => [...prevToasts, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    }, []);

    // FIX: Replaced JSX with React.createElement to be compatible with .ts file extension, which cannot parse JSX syntax.
    return React.createElement(
        ToastContext.Provider,
        { value: { addToast } },
        children,
        React.createElement(
            'div',
            { className: "fixed top-5 right-5 z-[100]" },
            toasts.map(toast =>
                React.createElement(Toast, { key: toast.id, toast: toast, onDismiss: removeToast })
            )
        )
    );
};
