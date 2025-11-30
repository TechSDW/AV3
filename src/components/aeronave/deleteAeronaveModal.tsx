import { Input } from '../ui/input';
import { Label } from '../ui/label';
import BaseModal from '../globals/baseModal';
import { useState } from 'react';
import { useAeronave } from '../../hooks/useAeronave'; 

type DeleteModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function DeleteAeronaveModal({ isOpen, onClose }: DeleteModalProps) {
  const { handleDelete, error } = useAeronave();
  
  const [deleteId, setDeleteId] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleClose = () => {
    setDeleteId('');
    setLocalError(null);
    onClose();
  };

  const handleConfirm = async () => {
    const id = Number(deleteId);

    if (isNaN(id) || id <= 0) {
      setLocalError('Por favor, digite um ID numérico válido da aeronave.');
      return;
    }
    
    setLocalError(null);
    setIsDeleting(true);

    try {
      const success = await handleDelete(id);
      setIsDeleting(false);

      if (success) {
        alert(`Aeronave ID ${id} deletada com sucesso!`);
        handleClose();
      } else {
        setLocalError(`Aeronave ID ${id} não encontrada.`);
      }
    } catch (err: any) {
      setIsDeleting(false);
      setLocalError(err.message || 'Erro ao tentar deletar a aeronave.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Deletar Aeronave"
      actionButtonText={isDeleting ? "Deletando..." : "Confirmar Deleção"}
      onConfirm={handleConfirm}
      disabled={isDeleting}
    >
      <div className="space-y-4">
        <p className="text-red-600 font-semibold">
          Atenção: Esta ação é irreversível.
        </p>
        
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}
        
        <div>
          <Label htmlFor="id-deletar">ID da Aeronave</Label>
          <Input 
            id="id-deletar" 
            type="number" 
            placeholder="Digite o ID numérico" 
            value={deleteId}
            onChange={(e) => setDeleteId(e.target.value)}
            disabled={isDeleting}
          />
        </div>
        <p className="text-sm text-gray-500">
          Você deve digitar o **ID** da aeronave para confirmar a exclusão.
        </p>
      </div>
    </BaseModal>
  );
}