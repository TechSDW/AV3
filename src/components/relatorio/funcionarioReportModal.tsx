import { useState } from 'react';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import BaseModal from '../globals/baseModal';
import { useFuncionario } from '../../hooks/useFuncionario';
import { toast } from 'sonner';
import { ReportColumnsPayload } from '../../types/reportTypes';

export interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onGenerate: (data: ReportColumnsPayload) => Promise<boolean>;
}

const FUNCIONARIO_COLUMN_MAP: Record<string, string> = {
    "nome": "nome",
    "cpf": "cpf",
    "telefone": "telefone",
    "endereco": "endereco",
    "usuario": "usuario",
    "nivel_permissao": "nivel_permissao",
};

const options = [
    { id: "nome", label: "Nome Completo" },
    { id: "cpf", label: "CPF" },
    { id: "telefone", label: "Telefone" },
    { id: "endereco", label: "Endereço" },
    { id: "usuario", label: "Nome de Usuário" },
    { id: "nivel_permissao", label: "Nível de Permissão" },
];

export default function FuncionarioReportModal({ isOpen, onClose, onGenerate }: ReportModalProps) {    
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleCheckboxChange = (option: string) => {
        setSelectedOptions(prev => 
            prev.includes(option) 
                ? prev.filter(item => item !== option)
                : [...prev, option]
        );
    };

    const handleGenerateReport = async () => {
        if (selectedOptions.length === 0) {
            toast.error("Selecione pelo menos uma coluna para o relatório.");
            return;
        }

        setIsGenerating(true);

        const dbColumns = selectedOptions.map(optionId => FUNCIONARIO_COLUMN_MAP[optionId]).filter(Boolean);

        const payload: ReportColumnsPayload = {
            selectedColumns: dbColumns,
        };
        
        const success = await onGenerate(payload); 

        setIsGenerating(false);
        if (success) {
            toast.success("Relatório de Funcionários gerado e download iniciado.");
            setSelectedOptions([]);
            onClose();
        } else {
            toast.error("Falha ao gerar o relatório. Verifique o console."); 
        }
    };

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title="Relatório de Funcionários"
            actionButtonText={isGenerating ? "Gerando..." : "Gerar Relatório"}
            onConfirm={handleGenerateReport}
            disabled={isGenerating || selectedOptions.length === 0}
        >
            <p className="text-center mb-6 text-gray-600">Selecione as informações que deseja incluir:</p>
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                {options.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                        <Checkbox 
                            id={option.id} 
                            checked={selectedOptions.includes(option.id)}
                            onCheckedChange={() => handleCheckboxChange(option.id)}
                        />
                        <Label htmlFor={option.id} className="cursor-pointer">{option.label}</Label>
                    </div>
                ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 border-l-4 border-blue-400 text-sm text-blue-700">
                ℹ️ A coluna **Etapas Designadas** será **sempre incluída** no final do relatório.
            </div>
        </BaseModal>
    );
}