import { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import BaseModal from '../globals/baseModal';
import { Loader2 } from 'lucide-react';
import { useFuncionario } from '../../hooks/useFuncionario';

type DeleteModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function DeleteFuncionarioModal({ isOpen, onClose }: DeleteModalProps) {
    const { handleDelete, error: apiError } = useFuncionario();
    
    const [idToDelete, setIdToDelete] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const handleConfirm = async () => {
        setLocalError(null);
        const id = parseInt(idToDelete);

        if (isNaN(id) || idToDelete.trim() === '') {
            setLocalError('Por favor, digite um ID válido para confirmar a deleção.');
            return;
        }

        setIsLoading(true);
        try {
            const success = await handleDelete(id);

            if (success) {
                alert(`Funcionário ID ${id} deletado com sucesso.`);
                onClose();
                setIdToDelete('');
            } else {
                 setLocalError(apiError || 'Falha ao deletar. Verifique o ID ou dependências.');
            }
        } catch (err: any) {
            setLocalError(err.message || 'Erro de rede ou servidor ao deletar.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title="Deletar Funcionário"
            actionButtonText={isLoading ? <Loader2 className="animate-spin w-4 h-4" /> : "Confirmar Deleção"}
            onConfirm={handleConfirm}
            disabled={isLoading}
        >
            <div className="space-y-4">
                {(localError || apiError) && (
                     <div className="p-3 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded">
                        {localError || apiError}
                    </div>
                )}
                <p className="text-red-600 font-semibold text-center">
                    Atenção: Esta ação é irreversível.
                </p>
                <div>
                    <Label htmlFor="id-deletar">ID do Funcionário</Label>
                    <Input 
                        id="id-deletar" 
                        placeholder="Digite o ID para confirmar" 
                        value={idToDelete}
                        onChange={(e) => setIdToDelete(e.target.value)}
                    />
                </div>
            </div>
        </BaseModal>
    );
}