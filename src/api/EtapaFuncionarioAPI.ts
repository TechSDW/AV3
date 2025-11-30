import { EtapaFuncionario } from '../types/types'; 

type CreateEtapaFuncionarioPayload = Omit<EtapaFuncionario, 'id'>; 

const API_BASE_URL = 'http://localhost:3001/api/etapa-funcionario'; 

async function handleResponseError(response: Response, defaultMessage: string): Promise<never> {
    const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
    throw new Error(errorData.error || `${defaultMessage}. Status: ${response.status}`);
}

export async function createEtapaFuncionario(payload: CreateEtapaFuncionarioPayload): Promise<number> {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao designar funcionário à etapa');
    }

    const result = await response.json();
    return result.id;
}

export async function fetchAllEtapaFuncionarios(): Promise<EtapaFuncionario[]> {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar designações de etapas/funcionários');
    }
    
    return response.json();
}

export async function fetchEtapaFuncionarioById(id: number): Promise<EtapaFuncionario> {
    const response = await fetch(`${API_BASE_URL}/${id}`);

    if (response.status === 404) {
        throw new Error(`Designação com ID ${id} não encontrada.`);
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar designação');
    }
    
    return response.json();
}

export async function deleteEtapaFuncionario(id: number): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });

    if (response.status === 204) {
        return true;
    }
    
    if (response.status === 404) {
        return false;
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao remover designação');
    }
    
    return false;
}