import { Peca } from '../types/types';

type CreatePecaPayload = Omit<Peca, 'id'>;
type UpdatePecaPayload = Partial<Peca>;

const API_BASE_URL = 'http://localhost:3001/api/pecas'; 

async function handleResponseError(response: Response, defaultMessage: string): Promise<never> {
    const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
    throw new Error(errorData.error || `${defaultMessage}. Status: ${response.status}`);
}

export async function createPeca(payload: CreatePecaPayload): Promise<number> {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await handleResponseError(response, 'Falha na criação da peça');
    }

    const result = await response.json();
    return result.id; 
}

export async function fetchAllPecas(): Promise<Peca[]> {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar peças');
    }
    
    return response.json();
}

export async function fetchPecaById(id: number): Promise<Peca> {
    const response = await fetch(`${API_BASE_URL}/${id}`);

    if (response.status === 404) {
        throw new Error(`Peça com ID ${id} não encontrada.`);
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar peça');
    }
    
    return response.json();
}

export async function updatePeca(id: number, data: UpdatePecaPayload): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data), 
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Peça não encontrada ou nenhum dado para atualizar.');
        }
        if (response.status === 400) {
            throw new Error('ID de Aeronave fornecido para atualização não existe.');
        }
        await handleResponseError(response, 'Falha ao atualizar peça');
    }
    
    return true; 
}

export async function deletePeca(id: number): Promise<boolean> {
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
        throw new Error(errorData.error || 'Não é possível excluir: A peça está em uso ou associada a um registro de estoque.');
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao deletar peça');
    }
    
    return false;
}