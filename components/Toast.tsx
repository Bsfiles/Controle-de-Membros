
import React, { useEffect } from 'react';
import { Toast as ToastType } from '../types';

interface ToastProps {
    toast: ToastType;
    onDismiss: (id: number) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(toast.id);
        }, 5000);

        return () => {
            clearTimeout(timer);
        };
    }, [toast, onDismiss]);

    const baseClasses = 'flex items-center w-full max-w-xs p-4 my-2 rounded-lg shadow text-gray-200 bg-gray-800 animate-slide-in-bottom border-l-4';
    const typeClasses = {
        success: 'border-green-500',
        error: 'border-red-500',
        info: 'border-blue-500',
    };

    return (
        <div className={`${baseClasses} ${typeClasses[toast.type]}`} role="alert">
            <div className="text-sm font-normal">{toast.message}</div>
            <button
                type="button"
                className="ms-auto -mx-1.5 -my-1.5 bg-gray-800 text-gray-400 hover:text-white rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-700 inline-flex items-center justify-center h-8 w-8"
                onClick={() => onDismiss(toast.id)}
                aria-label="Close"
            >
                <span className="sr-only">Close</span>
                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                </svg>
            </button>
        </div>
    );
};

export default Toast;