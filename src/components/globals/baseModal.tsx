import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';

type BaseModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    actionButtonText: string | ReactNode;
    disabled?: boolean; 
    onConfirm: () => void | Promise<any[] | void>; 
};

export default function BaseModal({ 
    isOpen, 
    onClose, 
    title, 
    children,
    actionButtonText,
    onConfirm,
    disabled = false,
}: BaseModalProps) {

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="bg-white rounded-lg p-8 max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-2xl mb-6 text-center capitalize">{title}</h2>
                        {children}
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={onClose}
                                className="flex-1 py-3 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-colors border border-gray-300"
                            >
                                Cancelar
                            </button>
                            <button
                                disabled={disabled} 
                                onClick={onConfirm}
                                className={`flex-1 py-3 px-6 text-white rounded-lg transition-colors ${
                                    disabled 
                                    ? 'bg-gray-400 cursor-not-allowed' 
                                    : 'bg-blue-600 hover:bg-blue-700'
                                }`}
                            >
                                {actionButtonText}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}