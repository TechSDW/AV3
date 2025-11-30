import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Users } from 'lucide-react';
import { useAeronave } from '../hooks/useAeronave'; 
import { useFuncionario } from '../hooks/useFuncionario'; 
import AeronaveReportModal from './relatorio/aeronaveReportModal';
import FuncionarioReportModal from './relatorio/funcionarioReportModal';

type RelatoriosProps = {
    onNavigate: (page: 'home' | 'aeronaves' | 'funcionarios' | 'relatorios' | 'importar-exportar') => void;
};

type ReportType = 'aeronave' | 'funcionarios' | null;

export default function Relatorios({ onNavigate }: RelatoriosProps) {
    const [modalOpen, setModalOpen] = useState<ReportType>(null);
    const { handleDownloadReport: handleDownloadAeronaveReport } = useAeronave(); 
    const { handleDownloadReport: handleDownloadFuncionarioReport } = useFuncionario();

    const handleCloseModal = () => {
        setModalOpen(null);
    };

    const renderModal = () => {
        if (!modalOpen) return null;

        const baseModalProps = {
            isOpen: true,
            onClose: handleCloseModal,
        };

        switch (modalOpen) {
            case 'aeronave':
                return (
                    <AeronaveReportModal 
                        {...baseModalProps} 
                        onGenerate={handleDownloadAeronaveReport} 
                    />
                );
            case 'funcionarios':
                return (
                    <FuncionarioReportModal 
                        {...baseModalProps} 
                        onGenerate={handleDownloadFuncionarioReport} 
                    />
                );
            default:
                return null;
        }
    };
    
    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="min-h-screen flex items-center justify-center"
            >
                <div className="w-full max-w-md px-8">
                    <div className="text-center mb-12">
                        <h1 className="text-white text-5xl">Relatórios</h1>
                    </div>

                    <motion.div
                        className="space-y-4"
                        initial="hidden"
                        animate="visible"
                        variants={{
                            visible: {
                                transition: {
                                    staggerChildren: 0.1
                                }
                            }
                        }}
                    >
                        <motion.button
                            variants={{
                                hidden: { opacity: 0, x: -20 },
                                visible: { opacity: 1, x: 0 }
                            }}
                            onClick={() => setModalOpen('aeronave')}
                            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <Plane className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">Aeronave</span>
                        </motion.button>
                        
                        <motion.button
                            variants={{
                                hidden: { opacity: 0, x: -20 },
                                visible: { opacity: 1, x: 0 }
                            }}
                            onClick={() => setModalOpen('funcionarios')}
                            className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <Users className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">Funcionários</span>
                        </motion.button>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.3 }}
                        className="mt-6 flex justify-end"
                    >
                        <button
                            onClick={() => onNavigate('home')}
                            className="py-3 px-8 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                            <span className="relative z-10">Voltar</span>
                        </button>
                    </motion.div>
                </div>
            </motion.div>

            <AnimatePresence>
                {renderModal()}
            </AnimatePresence>
        </>
    );
}