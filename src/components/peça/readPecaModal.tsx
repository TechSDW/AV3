import BaseModal from '../globals/baseModal';
import { Wrench, Plane } from 'lucide-react';
import { usePeca } from '../../hooks/usePeca'; 
import { useEffect } from 'react';

type ReadModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function ReadPecaModal({ isOpen, onClose }: ReadModalProps) {
  const { pecas, isLoadingList, error, loadPecas } = usePeca();
  
  useEffect(() => {
    if (isOpen) {
      loadPecas();
    }
  }, [isOpen, loadPecas]);

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Listagem de Peças"
      actionButtonText={isLoadingList ? "Atualizando..." : "Atualizar Lista"}
      onConfirm={loadPecas}
      disabled={isLoadingList}
    >
      <div className="space-y-4">
        {error && <p className="text-red-500 font-medium text-center">{error}</p>}
        
        {isLoadingList && (
            <p className="text-center text-blue-500">Carregando dados das peças...</p>
        )}
        
        <div className="p-4 bg-gray-100 rounded-lg max-h-96 overflow-y-auto">
          {!isLoadingList && pecas.length === 0 ? (
            <p className="text-center text-gray-500">Nenhuma peça encontrada.</p>
          ) : (
            <ul className="divide-y divide-gray-300">
              {pecas.map((peca) => (
                <li key={peca.id} className="py-3 border-b border-gray-200">
                  <div className="flex items-start gap-3">
                    <Wrench className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <p className="font-bold">{peca.nome} (ID: {peca.id})</p>
                      <p className="text-sm text-gray-700">Fornecedor: {peca.fornecedor || 'N/A'} | Tipo: {peca.tipo}</p>
                      <div className="text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                            <Plane className="w-3 h-3" /> Aeronave ID: {peca.aeronave_id}
                        </span>
                        <span className="font-medium mt-1 block">Status: **{peca.status}**</span>
                        {peca.observacoes && <p className="text-xs italic text-gray-400 mt-1">Obs: {peca.observacoes}</p>}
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