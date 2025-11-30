export interface Aeronave {
    id: number;
    codigo: string;
    modelo: string;
    tipo: 'COMERCIAL' | 'MILITAR';
    capacidade: number;
    alcance_km: number;
    cliente_nome: string;
}

export interface Peca {
    id: number;
    aeronave_id: number;
    nome: string;
    tipo: 'NACIONAL' | 'IMPORTADA';
    fornecedor: string | null;
    status: 'EM_PRODUCAO' | 'EM_TRANSPORTE' | 'PRONTA';
    observacoes: string | null;
}

export interface Funcionario {
    id: number;
    nome: string;
    cpf: string;
    telefone: string | null;
    endereco: string | null;
    usuario: string;
    nivel_permissao: 'ADMINISTRADOR' | 'ENGENHEIRO' | 'OPERADOR';
    senha: string;
}

export interface Etapa {
    id: number;
    aeronave_id: number;
    nome: string;
    ordem_etapa: number;
    status: 'PENDENTE' | 'ANDAMENTO' | 'CONCLUIDA';
}

export interface EtapaFuncionario {
    id: number;
    etapa_id: number;
    funcionario_id: number;
    designado_em: string;
}