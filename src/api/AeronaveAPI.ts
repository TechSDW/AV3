import { Aeronave } from '../types/types'; 

type CreateAeronavePayload = Omit<Aeronave, 'id'>;
type UpdateAeronavePayload = Partial<Aeronave>;

const API_BASE_URL = 'http://localhost:3001/api/aeronaves';

async function handleResponseError(response: Response, defaultMessage: string): Promise<never> {
    const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
    // Lança um erro com a mensagem do backend ou uma mensagem padrão
    throw new Error(errorData.error || `${defaultMessage}. Status: ${response.status}`);
}

export async function createAeronave(payload: CreateAeronavePayload): Promise<number> {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await handleResponseError(response, 'Falha na criação da aeronave');
    }

    const result = await response.json();
    return result.id;
}

export async function fetchAllAeronaves(): Promise<Aeronave[]> {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao buscar aeronaves');
    }
    
    return response.json();
}

export async function fetchAeronaveById(id: number): Promise<Aeronave> {
    const response = await fetch(`${API_BASE_URL}/${id}`);

    if (!response.ok) {
        if (response.status === 404) {
             throw new Error(`Aeronave com ID ${id} não encontrada.`);
        }
        await handleResponseError(response, 'Falha ao buscar aeronave');
    }
    
    return response.json();
}

export async function updateAeronave(id: number, data: UpdateAeronavePayload): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data), 
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Aeronave não encontrada ou nenhum dado para atualizar.');
        }
        if (response.status === 409) {
            throw new Error('Código da aeronave já existe, pois deve ser único.');
        }
        await handleResponseError(response, 'Falha ao atualizar aeronave');
    }
    
    return true; 
}

export async function deleteAeronave(id: number): Promise<boolean> {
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
        throw new Error(errorData.error || 'Não é possível excluir: A aeronave está designada a uma Etapa.');
    }

    if (!response.ok) {
        await handleResponseError(response, 'Falha ao deletar aeronave');
    }
    
    return false;
}

export async function downloadAeronaveReport(selectedColumns: Record<string, boolean>): Promise<Response> {
    const params = new URLSearchParams();
    for (const key in selectedColumns) {
        if (selectedColumns[key] === true) {
            params.append(key, 'true');
        }
    }
    
    const queryParams = params.toString();
    const url = `${API_BASE_URL}/report${queryParams ? '?' + queryParams : ''}`;

    const response = await fetch(url, {
        method: 'GET',
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido ao gerar relatório.' }));
        throw new Error(errorData.error || `Falha ao gerar relatório de aeronaves. Status: ${response.status}`);
    }
    
    return response; 
}