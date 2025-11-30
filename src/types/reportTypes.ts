export interface ReportColumnsPayload {
    selectedColumns: string[]; 
    filterByStatus?: 'ativo' | 'inativo' | 'todos';

    [key: string]: any; 
}

export interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onGenerate: (data: ReportColumnsPayload) => Promise<boolean>;
}