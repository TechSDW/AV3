import { useState, useCallback } from 'react';
import { EtapaFuncionario } from '../types/types';
import * as api from '../api/EtapaFuncionarioAPI'; 

type CreateEtapaFuncionarioPayload = Omit<EtapaFuncionario, 'id'>;

interface UseEtapaFuncionarioResult {
    designacoes: EtapaFuncionario[];
    isLoadingList: boolean;
    error: string | null;

    loadDesignacoes: () => Promise<void>;
    handleCreate: (data: CreateEtapaFuncionarioPayload) => Promise<boolean>;
    handleReadOne: (id: number) => Promise<EtapaFuncionario | null>;
    handleDelete: (id: number) => Promise<boolean>;
}

export const useEtapaFuncionario = (): UseEtapaFuncionarioResult => {
    const [designacoes, setDesignacoes] = useState<EtapaFuncionario[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadDesignacoes = useCallback(async () => {
        setIsLoadingList(true);
        setError(null);
        try {
            const data = await api.fetchAllEtapaFuncionarios();
            setDesignacoes(data);
        } catch (err: any) {
            console.error('Erro ao carregar designações:', err);
            setError(err.message || 'Erro ao carregar a lista de designações.'); 
        } finally {
            setIsLoadingList(false);
        }
    }, []);

    const handleCreate = async (data: CreateEtapaFuncionarioPayload): Promise<boolean> => {
        setError(null);
        try {
            const newId = await api.createEtapaFuncionario(data);
            await loadDesignacoes(); 
            return true;
        } catch (err: any) {
            console.error('Erro ao designar funcionário:', err);
            setError(err.message || 'Erro desconhecido ao designar funcionário.');
            return false;
        }
    };

    const handleReadOne = async (id: number): Promise<EtapaFuncionario | null> => {
        setError(null);
        try {
            const designacao = await api.fetchEtapaFuncionarioById(id);
            return designacao;
        } catch (err: any) {
            console.error(`Erro ao buscar designação ID ${id}:`, err);
            setError(err.message || `Erro ao buscar designação com ID ${id}.`);
            return null;
        }
    };
    
    const handleDelete = async (id: number): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.deleteEtapaFuncionario(id);
            if (success) {
                setDesignacoes(prev => prev.filter(designacao => designacao.id !== id));
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao deletar designação:', err);
            setError(err.message || 'Erro ao deletar.');
            throw new Error(err.message || 'Erro ao deletar.'); 
        }
    };

    return {
        designacoes,
        isLoadingList,
        error,
        loadDesignacoes,
        handleCreate,
        handleReadOne,
        handleDelete,
    };
};