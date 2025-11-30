import { useState } from 'react';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import BaseModal from '../globals/baseModal';

type ReportModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: Record<string, boolean>) => Promise<boolean>;
};

const REPORT_OPTIONS = [
  { id: "codigo", label: "Código da Aeronave (Unique)" },
  { id: "modelo", label: "Modelo da Aeronave" },
  { id: "tipo", label: "Tipo (COMERCIAL/MILITAR)" },
  { id: "capacidade", label: "Capacidade (Pax)" },
  { id: "alcance_km", label: "Alcance (km)" },
  { id: "cliente_nome", label: "Nome do Cliente" },
  { id: "pecas_associadas", label: "Peças Associadas" },
  { id: "etapas_associadas", label: "Etapas de Manutenção" },
];


export default function AeronaveReportModal({ isOpen, onClose, onGenerate }: ReportModalProps) {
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
        alert("Por favor, selecione ao menos uma coluna para o relatório.");
        return;
    }
    
    setIsGenerating(true);

    const reportDataPayload = selectedOptions.reduce((acc, columnId) => {
        acc[columnId] = true;
        return acc;
    }, {} as Record<string, boolean>);

    try {
        const success = await onGenerate(reportDataPayload);

        if (success) {
            console.log('Relatório de Aeronaves gerado com sucesso.');
        } else {
            console.error('Falha ao gerar o relatório. Verifique os logs.');
        }
        
    } catch (error) {
        console.error("Erro no envio da requisição de relatório:", error);
    } finally {
        setIsGenerating(false);
        setSelectedOptions([]);
        onClose();
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Relatório de Aeronaves"
      actionButtonText={isGenerating ? "Gerando..." : "Gerar Relatório"}
      onConfirm={handleGenerateReport}
      disabled={isGenerating || selectedOptions.length === 0}
    >
      <p className="text-center mb-6 text-gray-600">Selecione as informações que deseja incluir:</p>
      <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
        {REPORT_OPTIONS.map((option) => (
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
    </BaseModal>
  );
}