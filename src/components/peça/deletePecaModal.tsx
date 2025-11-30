import { Input } from '../ui/input';
import { Label } from '../ui/label';
import BaseModal from '../globals/baseModal';
import { useState } from 'react';
import { usePeca } from '../../hooks/usePeca'; 

type DeleteModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function DeletePecaModal({ isOpen, onClose }: DeleteModalProps) {
  const { handleDelete, error } = usePeca();
  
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
      setLocalError('Por favor, digite um ID numérico válido da peça.');
      return;
    }
    
    setLocalError(null);
    setIsDeleting(true);

    try {
      const success = await handleDelete(id);
      setIsDeleting(false);

      if (success) {
        alert(`Peça ID ${id} deletada com sucesso!`);
        handleClose();
      } else {
        setLocalError(`Peça ID ${id} não encontrada.`);
      }
    } catch (err: any) {
      setIsDeleting(false);
      setLocalError(err.message || 'Erro ao tentar deletar a peça.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Deletar Peça"
      actionButtonText={isDeleting ? "Deletando..." : "Confirmar Deleção"}
      onConfirm={handleConfirm}
      disabled={isDeleting}
    >
      <div className="space-y-4">
        <p className="text-red-600 font-semibold">
          Atenção: A peça será removida da aeronave associada.
        </p>
        
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}
        
        <div>
          <Label htmlFor="id-deletar">ID da Peça</Label>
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
          Você deve digitar o **ID** da peça para confirmar a exclusão.
        </p>
      </div>
    </BaseModal>
  );
}