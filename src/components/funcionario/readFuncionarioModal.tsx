import { useEffect } from 'react';
import BaseModal from '../globals/baseModal';
import { User, Loader2 } from 'lucide-react'; 
import { useFuncionario } from '../../hooks/useFuncionario'; 
import { Funcionario } from '../../types/types';

type ListModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function ReadFuncionarioModal({ isOpen, onClose }: ListModalProps) {
    const { 
        funcionarios, 
        isLoadingList, 
        error: apiError, 
        loadFuncionarios 
    } = useFuncionario(); 

    const getCargoName = (nivel: Funcionario['nivel_permissao'] | string) => {
        if (!nivel) return 'N/A';
        return nivel.charAt(0) + nivel.slice(1).toLowerCase();
    };

    useEffect(() => {
        if (isOpen) {
            loadFuncionarios();
        }
    }, [isOpen, loadFuncionarios]);


    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title="Listagem de Funcionários"
            actionButtonText={isLoadingList ? <Loader2 className="animate-spin w-4 h-4" /> : "Atualizar Lista"}
            onConfirm={loadFuncionarios}
            disabled={isLoadingList}
        >
            <div className="space-y-4">
                {apiError && (
                    <div className="p-3 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded">
                        Erro ao carregar lista: {apiError}
                    </div>
                )}
                
                <div className="p-4 bg-gray-100 rounded-lg max-h-64 overflow-y-auto">
                    {isLoadingList ? (
                        <p className="flex items-center justify-center text-center text-gray-500">
                            <Loader2 className="animate-spin w-4 h-4 mr-2" /> Carregando lista...
                        </p>
                    ) : (
                        funcionarios.length === 0 ? (
                            <p className="text-center text-gray-500">Nenhum funcionário cadastrado.</p>
                        ) : (
                            <ul className="divide-y divide-gray-300">
                                {funcionarios.map((func) => (
                                    <li key={func.id} className="flex items-center justify-between py-2">
                                        <div className="flex items-center gap-3">
                                            <User className="w-5 h-5 text-blue-600" />
                                            <div>
                                                <p className="font-semibold">{func.nome} (ID: {func.id})</p>
                                                <p className="text-sm text-gray-600">
                                                    Cargo: **{getCargoName(func.nivel_permissao)}** | CPF: {func.cpf}
                                                </p>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )
                    )}
                </div>
            </div>
        </BaseModal>
    );
}