import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, RefreshCw, Trash, List } from 'lucide-react';

import CreateAeronaveModal from './aeronave/createAeronaveModal';
import UpdateAeronaveModal from './aeronave/updateAeronaveModal';
import DeleteAeronaveModal from './aeronave/deleteAeronaveModal';
import ReadAeronaveModal from './aeronave/readAeronaveModal';

import CreatePecaModal from './peça/createPecaModal';
import UpdatePecaModal from './peça/updatePecaModal';
import DeletePecaModal from './peça/deletePecaModal';
import ReadPecaModal from './peça/readPecaModal';

import CreateEtapaModal from './etapa/createEtapaModal';
import UpdateEtapaModal from './etapa/updateEtapaModal';
import DeleteEtapaModal from './etapa/deleteEtapaModal';
import ReadEtapaModal from './etapa/readEtapaModal';

export type HoverMenu = 'cadastrar' | 'atualizar' | 'deletar' | 'listar' | null;
export type SubMenu = 'aeronave' | 'peca' | 'etapa' | null;
export type ModalState = { action: HoverMenu; subMenu: SubMenu } | null;

type AeronavesProps = {
    onNavigate: (page: 'home' | 'aeronaves' | 'funcionarios' | 'relatorios' | 'importar-exportar') => void;
};

export default function Aeronaves({ onNavigate }: AeronavesProps) {
    const [hoveredButton, setHoveredButton] = useState<HoverMenu>(null);
    const [modalOpen, setModalOpen] = useState<ModalState>(null);
    const [showLine, setShowLine] = useState(false);
    const [showButtons, setShowButtons] = useState(false);

    useEffect(() => {
        const lineTimer = setTimeout(() => setShowLine(true), 300);
        const buttonsTimer = setTimeout(() => setShowButtons(true), 800);
        return () => {
            clearTimeout(lineTimer);
            clearTimeout(buttonsTimer);
        };
    }, []);

    const handleSubMenuClick = (action: HoverMenu, subMenu: SubMenu) => {
        setModalOpen({ action, subMenu });
        setHoveredButton(null);
    };
    
    const handleCloseModal = () => {
        setModalOpen(null);
    };

    const getIcon = (action: HoverMenu) => {
        switch (action) {
            case 'cadastrar':
                return <Plus className="w-5 h-5 relative z-10" />;
            case 'atualizar':
                return <RefreshCw className="w-5 h-5 relative z-10" />;
            case 'deletar':
                return <Trash className="w-5 h-5 relative z-10" />;
            case 'listar':
                return <List className="w-5 h-5 relative z-10" />;
            default:
                return null;
        }
    };

    const renderModal = () => {
        if (!modalOpen) return null;

        const { action, subMenu } = modalOpen;
        const modalProps = {
            isOpen: true,
            onClose: handleCloseModal,
        };

        if (subMenu === 'aeronave') {
            switch (action) {
                case 'cadastrar':
                    return <CreateAeronaveModal {...modalProps} />;
                case 'atualizar':
                    return <UpdateAeronaveModal {...modalProps} />;
                case 'deletar':
                    return <DeleteAeronaveModal {...modalProps} />;
                case 'listar':
                    return <ReadAeronaveModal {...modalProps} />;
            }
        }

        if (subMenu === 'peca') {
            switch (action) {
                case 'cadastrar':
                    return <CreatePecaModal {...modalProps} />;
                case 'atualizar':
                    return <UpdatePecaModal {...modalProps} />;
                case 'deletar':
                    return <DeletePecaModal {...modalProps} />;
                case 'listar':
                    return <ReadPecaModal {...modalProps} />;
            }
        }

        if (subMenu === 'etapa') {
            switch (action) {
                case 'cadastrar':
                    return <CreateEtapaModal {...modalProps} />;
                case 'atualizar':
                    return <UpdateEtapaModal {...modalProps} />;
                case 'deletar':
                    return <DeleteEtapaModal {...modalProps} />;
                case 'listar':
                    return <ReadEtapaModal {...modalProps} />;
            }
        }

        return null;
    };

    const buttons: HoverMenu[] = ['cadastrar', 'atualizar', 'deletar', 'listar'];

    return (
        <>
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="min-h-screen flex items-center justify-center"
            >
                <div className="w-full max-w-4xl px-8">
                    <div className="text-center mb-12">
                        <h1 className="text-white text-5xl">Aeronaves</h1>
                    </div>

                    <div className="flex items-center justify-center gap-8">
                        <div className="relative flex flex-col items-center">
                            <motion.div
                                initial={{ height: 0 }}
                                animate={showLine ? { height: '100%' } : { height: 0 }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className="w-1 bg-white absolute top-0"
                                style={{ height: buttons.length * 72 + (buttons.length - 1) * 16 }}
                            />
                        </div>

                        <div className="space-y-4 w-full max-w-md">
                            {buttons.map((button, index) => (
                                <motion.div
                                    key={button}
                                    initial={{ opacity: 0, x: -50 }}
                                    animate={showButtons ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
                                    transition={{ delay: index * 0.1, duration: 0.4 }}
                                    className="relative"
                                >
                                    <button
                                        onMouseEnter={() => setHoveredButton(button)}
                                        onMouseLeave={() => setHoveredButton(null)}
                                        onClick={() => {
                                        }}
                                        className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2 capitalize"
                                    >
                                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                                        {getIcon(button)}
                                        <span className="relative z-10">{button}</span>
                                    </button>
                                    
                                    <AnimatePresence>
                                        {hoveredButton === button && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="absolute left-full top-0 flex items-start pointer-events-auto ml-2"
                                                onMouseEnter={() => setHoveredButton(button)}
                                                onMouseLeave={() => setTimeout(() => setHoveredButton(null), 150)}
                                            >
                                                <div className="relative flex items-start">
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: '100%' }}
                                                        transition={{ duration: 0.3 }}
                                                        className="w-1 bg-white absolute left-0 top-0"
                                                        style={{ height: '100%' }}
                                                    />
                                                    <motion.div 
                                                        initial="hidden"
                                                        animate="visible"
                                                        variants={{
                                                            visible: {
                                                                transition: {
                                                                    staggerChildren: 0.08,
                                                                    delayChildren: 0.15
                                                                }
                                                            }
                                                        }}
                                                        className="flex flex-col gap-2 ml-4"
                                                    >
                                                        {['aeronave', 'peca', 'etapa'].map((subMenu) => (
                                                            <motion.button
                                                                key={subMenu}
                                                                variants={{
                                                                    hidden: { opacity: 0, scaleX: 0, originX: 0 },
                                                                    visible: { 
                                                                        opacity: 1, 
                                                                        scaleX: 1,
                                                                        transition: { 
                                                                            type: 'tween',
                                                                            duration: 0.1,
                                                                        }
                                                                    }
                                                                }}
                                                                onClick={() => handleSubMenuClick(button, subMenu as SubMenu)}
                                                                className="py-2 px-6 bg-white hover:bg-gray-200 text-black rounded-lg whitespace-nowrap transition-all duration-300 relative overflow-hidden group capitalize"
                                                            >
                                                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                                                                <span className="relative z-10">{subMenu}</span>
                                                            </motion.button>
                                                        ))}
                                                    </motion.div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1, duration: 0.3 }}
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
                    </div>
                </div>
            </motion.div>
            
            {renderModal()}
        </>
    );
}