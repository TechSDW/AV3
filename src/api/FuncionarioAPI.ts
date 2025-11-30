import { ReportColumnsPayload } from '../types/reportTypes';
import { Funcionario } from '../types/types'; 

const API_BASE_URL = 'http://localhost:3001/api/funcionarios'; 

type FuncionarioInput = Omit<Funcionario, 'id'>;

export async function loginFuncionario(usuario: string, senha: string): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usuario, senha }),
    });

    if (response.status === 401) {
        return false;
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
        throw new Error(errorData.error || `Falha no login. Status: ${response.status}`);
    }

    const result = await response.json();
    return result.success === true;
}

export async function createFuncionario(payload: FuncionarioInput): Promise<number> {

    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload), 
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
        throw new Error(errorData.error || `Falha na criação. Status: ${response.status}`);
    }

    const result = await response.json();
    return result.id;
}

export async function fetchFuncionarios(): Promise<Funcionario[]> {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
        throw new Error(errorData.error || `Falha ao buscar funcionários. Status: ${response.status}`);
    }

    return response.json();
}

export async function fetchFuncionarioById(id: number): Promise<Funcionario> {
    const response = await fetch(`${API_BASE_URL}/${id}`);

    if (response.status === 404) {
        throw new Error(`Funcionário com ID ${id} não encontrado.`);
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
        throw new Error(errorData.error || `Falha ao buscar funcionário. Status: ${response.status}`);
    }

    return response.json();
}

export async function updateFuncionario(id: number, data: Partial<FuncionarioInput>): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data), 
    });

    if (response.status === 404) {
        throw new Error('Funcionário não encontrado.');
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
        throw new Error(errorData.error || `Falha ao atualizar. Status: ${response.status}`);
    }

    return response.ok;
}

export async function deleteFuncionario(id: number): Promise<boolean> {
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
        throw new Error(errorData.error || 'Não é possível excluir: Funcionário está designado a uma Etapa.');
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido.' }));
        throw new Error(errorData.error || `Falha ao deletar. Status: ${response.status}`);
    }

    return false;
}

export async function downloadFuncionarioReport(payload: ReportColumnsPayload): Promise<Response> {
    const selectedColumns = payload.selectedColumns;
    const params = new URLSearchParams();
    
    selectedColumns.forEach(columnName => {
        params.append(columnName, 'true');
    });

    if (payload.filterByStatus) {
        params.append('status', payload.filterByStatus);
    }
    
    const queryParams = params.toString();
    const url = `${API_BASE_URL}/report${queryParams ? '?' + queryParams : ''}`;

    console.log("URL de Relatório sendo enviada:", url);

    const response = await fetch(url, {
        method: 'GET',
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro de servidor desconhecido ao gerar relatório.' }));
        throw new Error(errorData.error || `Falha ao gerar relatório. Status: ${response.status}`);
    }

    return response; 
}