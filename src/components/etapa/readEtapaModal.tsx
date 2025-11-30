import BaseModal from '../globals/baseModal';
import { ClipboardList } from 'lucide-react';
import { useEtapa } from '../../hooks/useEtapa'; 
import { useEffect } from 'react';

type ReadModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function ReadEtapaModal({ isOpen, onClose }: ReadModalProps) {
  const { etapas, isLoadingList, error, loadEtapas } = useEtapa();
  
  useEffect(() => {
    if (isOpen) {
      loadEtapas();
    }
  }, [isOpen, loadEtapas]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Sem Prazo';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Listagem de Etapas"
      actionButtonText={isLoadingList ? "Atualizando..." : "Atualizar Lista"}
      onConfirm={loadEtapas}
      disabled={isLoadingList}
    >
      <div className="space-y-4">
        {error && <p className="text-red-500 font-medium text-center">{error}</p>}
        
        {isLoadingList && (
            <p className="text-center text-blue-500">Carregando dados das etapas...</p>
        )}
        
        <div className="p-4 bg-gray-100 rounded-lg max-h-96 overflow-y-auto">
          {!isLoadingList && etapas.length === 0 ? (
            <p className="text-center text-gray-500">Nenhuma etapa encontrada.</p>
          ) : (
            <ul className="divide-y divide-gray-300">
              {etapas.map((etapa) => (
                <li key={etapa.id} className="py-3 border-b border-gray-200">
                  <div className="flex items-center justify-between gap-3">
                    <ClipboardList className="w-5 h-5 text-purple-600" />
                    <div className="flex-1">
                      <p className="font-bold">{etapa.ordem_etapa}. {etapa.nome}</p>
                      <div className="text-xs text-gray-500 mt-1">
                        <span>ID: {etapa.id} | Aeronave ID: {etapa.aeronave_id} | Status: **{etapa.status}**</span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </BaseModal>
  );
}