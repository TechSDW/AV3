import { useAeronave } from './useAeronave'; 
import { usePeca } from './usePeca';
import { useFuncionario } from './useFuncionario';
import { useEtapa } from './useEtapa';

export type AeronaveTipo = "COMERCIAL" | "MILITAR" | "CARGA";
export type PecaTipo = "IMPORTADA" | "NACIONAL";
export type PecaStatus = "PRONTA" | "EM_PRODUCAO" | "EM_TRANSPORTE" | "INSTALADA";
export type FuncionarioNivel = "ADMINISTRADOR" | "ENGENHEIRO" | "TECNICO";
export type EtapaStatus = "PENDENTE" | "ANDAMENTO" | "CONCLUIDA";

export type CreateAeronavePayload = { codigo: string; modelo: string; tipo: AeronaveTipo; capacidade: number; alcance_km: number; cliente_nome: string; };
export type CreatePecaPayload = { aeronave_id: number; nome: string; tipo: PecaTipo; fornecedor: string; status: PecaStatus; observacoes: string; };
export type FuncionarioInput = { nome: string; cpf: string; telefone: string; endereco: string; usuario: string; senha: string; nivel_permissao: FuncionarioNivel; };
export type CreateEtapaPayload = { aeronave_id: number; nome: string; ordem_etapa: number; status: EtapaStatus; };

export type AeronaveData = { id: number; codigo: string; modelo: string; tipo: AeronaveTipo; capacidade: number; alcance_km: number; cliente_nome: string; };
export type PecaData = { id: number; aeronave_id: number; nome: string; tipo: PecaTipo; fornecedor: string; status: PecaStatus; observacoes: string | null; };
export type FuncionarioData = { id: number; nome: string; cpf: string; telefone: string; endereco: string; usuario: string; senha: string; nivel_permissao: FuncionarioNivel; };
export type EtapaData = { id: number; aeronave_id: number; nome: string; ordem_etapa: number; status: EtapaStatus; };

export type ImportData = { aeronave: string[][]; peca: string[][]; funcionario: string[][]; etapa: string[][]; };
export type ImportLog = { type: 'success' | 'error' | 'info'; message: string; };

export interface ImportExportActions {
    createAeronave: (payload: CreateAeronavePayload) => Promise<boolean>; 
    createPeca: (payload: CreatePecaPayload) => Promise<boolean>;
    createFuncionario: (payload: FuncionarioInput) => Promise<number>; 
    createEtapa: (payload: CreateEtapaPayload) => Promise<boolean>;

    loadAeronaves: () => Promise<AeronaveData[]>;
    loadPecas: () => Promise<PecaData[]>;
    loadFuncionarios: () => Promise<FuncionarioData[]>;
    loadEtapas: () => Promise<EtapaData[]>;
}

export const useImportarExportar = (): ImportExportActions => {

    const { handleCreate: createAeronave, loadAeronaves } = useAeronave(); 
    const { handleCreate: createPeca, loadPecas } = usePeca();
    const { handleCreate: createFuncionario, loadFuncionarios } = useFuncionario();
    const { handleCreate: createEtapa, loadEtapas } = useEtapa();

    return {
        createAeronave: createAeronave as unknown as (payload: CreateAeronavePayload) => Promise<boolean>,
        createPeca: createPeca as unknown as (payload: CreatePecaPayload) => Promise<boolean>,
        createFuncionario: createFuncionario as (payload: FuncionarioInput) => Promise<number>,
        createEtapa: createEtapa as unknown as (payload: CreateEtapaPayload) => Promise<boolean>,

        loadAeronaves: loadAeronaves as unknown as () => Promise<AeronaveData[]>,
        loadPecas: loadPecas as unknown as () => Promise<PecaData[]>,
        loadFuncionarios: loadFuncionarios as unknown as () => Promise<FuncionarioData[]>,
        loadEtapas: loadEtapas as unknown as () => Promise<EtapaData[]>,
    };
};