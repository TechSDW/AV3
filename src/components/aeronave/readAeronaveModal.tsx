import BaseModal from '../globals/baseModal';
import { Plane } from 'lucide-react';
import { useAeronave } from '../../hooks/useAeronave'; 
import { useEffect } from 'react';

type ReadModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function ReadAeronaveModal({ isOpen, onClose }: ReadModalProps) {
  const { aeronaves, isLoadingList, error, loadAeronaves } = useAeronave();
  
  useEffect(() => {
    if (isOpen) {
      loadAeronaves();
    }
  }, [isOpen, loadAeronaves]);

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Listagem de Aeronaves"
      actionButtonText={isLoadingList ? "Atualizando..." : "Atualizar Lista"}
      onConfirm={loadAeronaves}
      disabled={isLoadingList}
    >
      <div className="space-y-4">
        {error && <p className="text-red-500 font-medium text-center">{error}</p>}
        
        {isLoadingList && (
            <p className="text-center text-blue-500">Carregando dados das aeronaves...</p>
        )}
        
        <div className="p-4 bg-gray-100 rounded-lg max-h-96 overflow-y-auto">
          {!isLoadingList && aeronaves.length === 0 ? (
            <p className="text-center text-gray-500">Nenhuma aeronave encontrada.</p>
          ) : (
            <ul className="divide-y divide-gray-300">
              {aeronaves.map((aero) => (
                <li key={aero.id} className="py-3 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <Plane className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-bold">{aero.codigo} - {aero.modelo} ({aero.tipo})</p>
                      <p className="text-sm text-gray-700">Cliente: {aero.cliente_nome}</p>
                      <div className="text-xs text-gray-500 mt-1 flex gap-4">
                        <span>ID: {aero.id}</span>
                        <span>Capacidade: {aero.capacidade}</span>
                        <span>Alcance: {aero.alcance_km} km</span>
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