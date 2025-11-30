import { useState, useCallback } from 'react';
import { Etapa } from '../types/types';
import * as api from '../api/EtapaAPI'; 

type CreateEtapaPayload = Omit<Etapa, 'id'>;
type UpdateEtapaPayload = Partial<Etapa>;

interface UseEtapaResult {
    etapas: Etapa[];
    isLoadingList: boolean;
    error: string | null;

    loadEtapas: () => Promise<Etapa[] | []>;
    handleCreate: (data: CreateEtapaPayload) => Promise<boolean>;
    handleReadOne: (id: number) => Promise<Etapa | null>;
    handleUpdate: (id: number, data: UpdateEtapaPayload) => Promise<boolean>;
    handleDelete: (id: number) => Promise<boolean>;
}

export const useEtapa = (): UseEtapaResult => {
    const [etapas, setEtapas] = useState<Etapa[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadEtapas = useCallback(async () => {
        setIsLoadingList(true);
        setError(null);
        try {
            const data = await api.fetchAllEtapas();
            setEtapas(data);

            return data;
        } catch (err: any) {
            console.error('Erro ao carregar etapas:', err);
            setError(err.message || 'Erro ao carregar a lista de etapas.'); 

            return [];
        } finally {
            setIsLoadingList(false);
        }
    }, []);

    const handleCreate = async (data: CreateEtapaPayload): Promise<boolean> => {
        setError(null);
        try {
            await api.createEtapa(data);
            await loadEtapas(); 
            return true;
        } catch (err: any) {
            console.error('Erro ao criar etapa:', err);
            setError(err.message || 'Erro desconhecido ao criar etapa.');
            return false;
        }
    };

    const handleReadOne = async (id: number): Promise<Etapa | null> => {
        setError(null);
        try {
            const etapa = await api.fetchEtapaById(id);
            return etapa;
        } catch (err: any) {
            console.error(`Erro ao buscar etapa ID ${id}:`, err);
            setError(err.message || `Erro ao buscar etapa com ID ${id}.`);
            return null;
        }
    };
    
    const handleUpdate = async (id: number, data: UpdateEtapaPayload): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.updateEtapa(id, data);
            if (success) {
                setEtapas(prev => 
                    prev.map(etapa => (etapa.id === id ? { ...etapa, ...data } as Etapa : etapa))
                );
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao atualizar etapa:', err);
            setError(err.message || 'Erro ao atualizar etapa.');
            return false;
        }
    };

    const handleDelete = async (id: number): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.deleteEtapa(id);
            if (success) {
                setEtapas(prev => prev.filter(etapa => etapa.id !== id));
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao deletar etapa:', err);
            setError(err.message || 'Erro ao deletar.');
            throw new Error(err.message || 'Erro ao deletar.'); 
        }
    };

    return {
        etapas,
        isLoadingList,
        error,
        loadEtapas,
        handleCreate,
        handleReadOne,
        handleUpdate,
        handleDelete,
    };
};