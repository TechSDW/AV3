import { Etapa } from '../types/types';

type CreateEtapaPayload = Omit<Etapa, 'id'>;
type UpdateEtapaPayload = Partial<Etapa>;

const API_BASE_URL = 'http://localhost:3001/api/etapas'; 

async function handleResponseError(response: Response, defaultMessage: string): Promise<never> {
    const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
    throw new Error(errorData.error || `${defaultMessage}. Status: ${response.status}`);
}

export async function createEtapa(payload: CreateEtapaPayload): Promise<number> {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await handleResponseError(response, 'Falha na criação da etapa');
    }

    const result = await response.json();
    return result.id; 
}

export async function fetchAllEtapas(): Promise<Etapa[]> {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar etapas');
    }
    
    return response.json();
}

export async function fetchEtapaById(id: number): Promise<Etapa> {
    const response = await fetch(`${API_BASE_URL}/${id}`);

    if (response.status === 404) {
        throw new Error(`Etapa com ID ${id} não encontrada.`);
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar etapa');
    }
    
    return response.json();
}

export async function updateEtapa(id: number, data: UpdateEtapaPayload): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data), 
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Etapa não encontrada ou nenhum dado para atualizar.');
        }
        if (response.status === 400) {
            throw new Error('ID de Aeronave fornecido para atualização não existe.');
        }
        await handleResponseError(response, 'Falha ao atualizar etapa');
    }
    
    return true; 
}

export async function deleteEtapa(id: number): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });

    if (response.status === 204) {
        return true;
    }
    
    if (response.status === 404) {
        return false;
    }

    if (response.status === 409) {
        const errorData = await response.json().catch(() => ({ error: 'Conflito de dependência.' }));
        throw new Error(errorData.error || 'Não é possível excluir: A etapa possui designações de funcionários ativas.');
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao deletar etapa');
    }
    
    return false;
}