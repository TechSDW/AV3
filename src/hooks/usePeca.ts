import { useState, useCallback } from 'react';
import { Peca } from '../types/types';
import * as api from '../api/PecaAPI'; 

type CreatePecaPayload = Omit<Peca, 'id'>;
type UpdatePecaPayload = Partial<Peca>;

interface UsePecaResult {
    pecas: Peca[];
    isLoadingList: boolean;
    error: string | null;

    loadPecas: () => Promise<Peca[] | []>;
    handleCreate: (data: CreatePecaPayload) => Promise<boolean>;
    handleReadOne: (id: number) => Promise<Peca | null>;
    handleUpdate: (id: number, data: UpdatePecaPayload) => Promise<boolean>;
    handleDelete: (id: number) => Promise<boolean>;
}

export const usePeca = (): UsePecaResult => {
    const [pecas, setPecas] = useState<Peca[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadPecas = useCallback(async () => {
        setIsLoadingList(true);
        setError(null);
        try {
            const data = await api.fetchAllPecas();
            setPecas(data);

            return data;
        } catch (err: any) {
            console.error('Erro ao carregar peças:', err);
            setError(err.message || 'Erro ao carregar a lista de peças.'); 

            return [];
        } finally {
            setIsLoadingList(false);
        }
    }, []);

    const handleCreate = async (data: CreatePecaPayload): Promise<boolean> => {
        setError(null);
        try {
            await api.createPeca(data);
            await loadPecas(); 
            return true;
        } catch (err: any) {
            console.error('Erro ao criar peça:', err);
            setError(err.message || 'Erro desconhecido ao criar peça.');
            return false;
        }
    };

    const handleReadOne = async (id: number): Promise<Peca | null> => {
        setError(null);
        try {
            const peca = await api.fetchPecaById(id);
            return peca;
        } catch (err: any) {
            console.error(`Erro ao buscar peça ID ${id}:`, err);
            setError(err.message || `Erro ao buscar peça com ID ${id}.`);
            return null;
        }
    };
    
    const handleUpdate = async (id: number, data: UpdatePecaPayload): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.updatePeca(id, data);
            if (success) {
                setPecas(prev => 
                    prev.map(peca => (peca.id === id ? { ...peca, ...data } as Peca : peca))
                );
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao atualizar peça:', err);
            setError(err.message || 'Erro ao atualizar peça.');
            return false;
        }
    };

    const handleDelete = async (id: number): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.deletePeca(id);
            if (success) {
                setPecas(prev => prev.filter(peca => peca.id !== id));
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao deletar peça:', err);
            setError(err.message || 'Erro ao deletar.');
            throw new Error(err.message || 'Erro ao deletar.'); 
        }
    };

    return {
        pecas,
        isLoadingList,
        error,
        loadPecas,
        handleCreate,
        handleReadOne,
        handleUpdate,
        handleDelete,
    };
};