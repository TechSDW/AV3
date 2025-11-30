import { useState, useCallback } from 'react';
import { Aeronave } from '../types/types';
import * as api from '../api/AeronaveAPI'; 

type CreateAeronavePayload = Omit<Aeronave, 'id'>;
type UpdateAeronavePayload = Partial<Aeronave>;

type ReportColumnsPayload = Record<string, boolean>;

interface UseAeronaveResult {
    handleDownloadReport: (data: ReportColumnsPayload) => Promise<boolean>;
}

interface UseAeronaveResult {
    aeronaves: Aeronave[];
    isLoadingList: boolean;
    error: string | null;

    loadAeronaves: () => Promise<Aeronave[] | []>;
    handleCreate: (data: CreateAeronavePayload) => Promise<boolean>;
    handleReadOne: (id: number) => Promise<Aeronave | null>;
    handleUpdate: (id: number, data: UpdateAeronavePayload) => Promise<boolean>;
    handleDelete: (id: number) => Promise<boolean>;
}

export const useAeronave = (): UseAeronaveResult => {
    const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadAeronaves = useCallback(async () => {
        setIsLoadingList(true);
        setError(null);
        try {
            const data = await api.fetchAllAeronaves();
            setAeronaves(data);

            return data;
        } catch (err: any) {
            console.error('Erro ao carregar aeronaves:', err);
            setError(err.message || 'Erro ao carregar a lista de aeronaves.'); 

            return [];
        } finally {
            setIsLoadingList(false);
        }
    }, []);

    const handleCreate = async (data: CreateAeronavePayload): Promise<boolean> => {
        setError(null);
        try {
            await api.createAeronave(data);
            await loadAeronaves();
            return true;
        } catch (err: any) {
            console.error('Erro ao criar aeronave:', err);
            setError(err.message || 'Erro desconhecido ao criar aeronave.');
            return false;
        }
    };

    const handleReadOne = async (id: number): Promise<Aeronave | null> => {
        setError(null);
        try {
            const aeronave = await api.fetchAeronaveById(id);
            return aeronave;
        } catch (err: any) {
            console.error(`Erro ao buscar aeronave ID ${id}:`, err);
            setError(err.message || `Erro ao buscar aeronave com ID ${id}.`);
            return null;
        }
    };
    
    const handleUpdate = async (id: number, data: UpdateAeronavePayload): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.updateAeronave(id, data);
            if (success) {
                setAeronaves(prev => 
                    prev.map(aero => (aero.id === id ? { ...aero, ...data } as Aeronave : aero))
                );
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao atualizar aeronave:', err);
            setError(err.message || 'Erro ao atualizar aeronave.');
            return false;
        }
    };

    const handleDelete = async (id: number): Promise<boolean> => {
        setError(null);
        try {
            const success = await api.deleteAeronave(id);
            if (success) {
                setAeronaves(prev => prev.filter(aero => aero.id !== id));
                return true;
            }

            return false;
        } catch (err: any) {
            console.error('Erro ao deletar aeronave:', err);
            setError(err.message || 'Erro ao deletar.');
            throw new Error(err.message || 'Erro ao deletar.'); 
        }
    };

    const handleDownloadReport = async (data: ReportColumnsPayload): Promise<boolean> => {
        setError(null);
        try {
            const response = await api.downloadAeronaveReport(data);

            const blob = await response.blob();

            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = 'relatorio_aeronaves.txt';
            
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="?(.+)"?$/);
                if (match && match[1]) {
                    filename = match[1];
                }
            }

            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = filename; 
            
            document.body.appendChild(a);
            a.click();
            
            window.URL.revokeObjectURL(downloadUrl);
            document.body.removeChild(a);

            return true;

        } catch (err: any) {
            console.error('Erro ao gerar/baixar relatório:', err);
            setError(err.message || 'Erro ao gerar o relatório.');
            return false;
        }
    };

    return {
        aeronaves,
        isLoadingList,
        error,
        loadAeronaves,
        handleCreate,
        handleReadOne,
        handleUpdate,
        handleDelete,
        handleDownloadReport,
    };
};