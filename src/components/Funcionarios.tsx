import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, RefreshCw, Trash, Search } from 'lucide-react'; 

import CreateFuncionarioModal from './funcionario/createFuncionarioModal';
import UpdateFuncionarioModal from './funcionario/updateFuncionarioModal';
import DeleteFuncionarioModal from './funcionario/deleteFuncionarioModal';
import ReadFuncionarioModal from './funcionario/readFuncionarioModal'; 

type FuncionariosProps = {
  onNavigate: (page: 'home' | 'aeronaves' | 'funcionarios' | 'relatorios' | 'importar-exportar') => void;
};

type ModalAction = 'cadastrar' | 'atualizar' | 'deletar' | 'read' | null;

export default function Funcionarios({ onNavigate }: FuncionariosProps) {
  const [modalOpen, setModalOpen] = useState<ModalAction>(null);

  const handleButtonClick = (action: ModalAction) => {
    const finalAction: ModalAction = (action as string) === 'listar' ? 'read' : action;
    setModalOpen(finalAction);
  };

  const getIcon = (action: ModalAction) => {
    switch (action) {
      case 'cadastrar':
        return <Plus className="w-5 h-5 relative z-10" />;
      case 'atualizar':
        return <RefreshCw className="w-5 h-5 relative z-10" />;
      case 'deletar':
        return <Trash className="w-5 h-5 relative z-10" />;
      case 'read':
        return <Search className="w-5 h-5 relative z-10" />;
      default:
        return null;
    }
  };

  const renderModal = () => {
    if (!modalOpen) return null;

    const modalProps = {
      isOpen: true,
      onClose: () => setModalOpen(null),
    };

    switch (modalOpen) {
      case 'cadastrar':
        return <CreateFuncionarioModal {...modalProps} />;
      case 'atualizar':
        return <UpdateFuncionarioModal {...modalProps} />;
      case 'deletar':
        return <DeleteFuncionarioModal {...modalProps} />;
      case 'read':
        return <ReadFuncionarioModal {...modalProps} />;
      default:
        return null;
    }
  };

  const buttons: ModalAction[] = ['cadastrar', 'atualizar', 'deletar', 'read'];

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
            <h1 className="text-white text-5xl">Funcionários</h1>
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
            {buttons.map((button) => (
              <motion.button
                key={button}
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  visible: { opacity: 1, x: 0 }
                }}
                onClick={() => handleButtonClick(button)}
                className="w-full py-4 px-6 bg-white hover:bg-gray-200 text-black rounded-lg transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2 capitalize"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-100 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                {getIcon(button)}
                <span className="relative z-10">{button === 'read' ? 'Buscar (Read)' : button}</span>
              </motion.button>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.3 }}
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

      {renderModal()}
    </>
  );
}