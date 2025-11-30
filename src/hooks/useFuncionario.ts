import { useState, useCallback, useEffect } from 'react';
import { 
    createFuncionario, 
    fetchFuncionarios, 
    fetchFuncionarioById,
    deleteFuncionario, 
    updateFuncionario,
    downloadFuncionarioReport
} from '../api/FuncionarioAPI';
import { Funcionario } from '../types/types'; 
import { ReportColumnsPayload } from '../types/reportTypes';

type FuncionarioInput = Omit<Funcionario, 'id'>;

export function useFuncionario() {
    const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]); 
    const [isLoadingList, setIsLoadingList] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadFuncionarios = useCallback(async () => {
        setIsLoadingList(true);
        setError(null);
        try {
            const data = await fetchFuncionarios(); 
            setFuncionarios(data);

            return data;
    } catch (err) {
        console.error('Erro ao carregar lista de funcionários:', err);
        setError('Não foi possível carregar a lista de funcionários.');

            return [];
        } finally {
            setIsLoadingList(false);
        }
    }, []);

    useEffect(() => {
        loadFuncionarios();
    }, [loadFuncionarios]);

    const handleReadOne = async (id: number): Promise<Funcionario | null> => {
        setError(null);
        try {
            const funcionario = await fetchFuncionarioById(id);
            return funcionario;
        } catch (err: any) {
            console.error(`Erro ao buscar funcionário ID ${id}:`, err);
            setError(err.message || `Erro ao buscar funcionário com ID ${id}.`);
            return null;
        }
    };

    const handleCreate = async (payload: FuncionarioInput) => {
        try {
            const newId = await createFuncionario(payload);
            await loadFuncionarios(); 
            return newId;
        } catch (err: any) {
            console.error('Erro ao criar funcionário:', err);
            throw new Error(err.message || 'Erro ao cadastrar funcionário.');
        }
    };

    const handleDelete = async (id: number) => {
        setError(null);
        try {
            const success = await deleteFuncionario(id);
            if (success) {
                setFuncionarios(prev => prev.filter(f => f.id !== id));
                return true;
            } else {
                throw new Error('Funcionário não encontrado para exclusão.'); 
            }
        } catch (err: any) {
            console.error('Erro ao deletar funcionário:', err);
            throw new Error(err.message || 'Erro ao deletar. Verifique se o funcionário está em uso.');
        }
    };

    const handleUpdate = async (id: number, data: Partial<FuncionarioInput>) => {
        setError(null);
        try {
            const success = await updateFuncionario(id, data);
            if (success) {
                await loadFuncionarios(); 
                return true;
            }
            return false;
        } catch (err: any) {
            console.error('Erro ao atualizar funcionário:', err);
            setError(err.message || 'Erro ao atualizar funcionário.');
            return false;
        }
    };

    const handleDownloadReport = async (data: ReportColumnsPayload): Promise<boolean> => {
        setError(null);
        try {
            const response = await downloadFuncionarioReport(data);

            const blob = await response.blob();

            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = 'relatorio_funcionarios_detalhado.txt'; 
            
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
            console.error('Erro ao gerar/baixar relatório de funcionário:', err);
            setError(err.message || 'Erro ao gerar o relatório de funcionários.');
            return false;
        }
    };

    return {
        funcionarios,
        isLoadingList,
        error,
        loadFuncionarios,
        handleReadOne,
        handleCreate,
        handleDelete,
        handleUpdate,
        handleDownloadReport
    };
}