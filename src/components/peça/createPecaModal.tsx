import { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import BaseModal from '../globals/baseModal';
import { usePeca } from '../../hooks/usePeca';
import { Peca } from '../../types/types'; 

type CreatePecaPayload = Omit<Peca, 'id' | 'status' | 'observacoes' | 'fornecedor'> & {
    status: Peca['status'];
    fornecedor: string;
    observacoes: string;
};

type CreateModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function CreatePecaModal({ isOpen, onClose }: CreateModalProps) {
  const { handleCreate, error, isLoadingList } = usePeca();
  
  const [formData, setFormData] = useState<CreatePecaPayload>({
    aeronave_id: 0,
    nome: '',
    tipo: 'NACIONAL',
    fornecedor: '',
    status: 'EM_PRODUCAO',
    observacoes: '',
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: id === 'aeronave_id' ? Number(value) : value,
    }));
    setLocalError(null);
  };
  
  const handleSelectChange = (value: string, field: 'tipo' | 'status') => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setLocalError(null);
  };

  const resetForm = () => {
    setFormData({
        aeronave_id: 0,
        nome: '',
        tipo: 'NACIONAL',
        fornecedor: '',
        status: 'EM_PRODUCAO',
        observacoes: '',
    });
    setLocalError(null);
  };

  const handleConfirm = async () => {
    if (!formData.aeronave_id || !formData.nome) {
      setLocalError("Por favor, preencha o ID da Aeronave e o Nome da Peça.");
      return;
    }

    const payload = {
        ...formData,
        fornecedor: formData.fornecedor || null,
        observacoes: formData.observacoes || null,
    };
    
    const success = await handleCreate(payload);

    if (success) {
      alert('Peça criada com sucesso!');
      resetForm();
      onClose();
    } else {
      setLocalError(error || 'Falha ao cadastrar: Verifique o ID da Aeronave e tente novamente.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={() => { resetForm(); onClose(); }}
      title="Cadastrar Nova Peça"
      actionButtonText={isLoadingList ? "Carregando..." : "Cadastrar"}
      onConfirm={handleConfirm}
      disabled={isLoadingList} 
    >
      <div className="space-y-4">
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}
        
        <div>
          <Label htmlFor="aeronave_id">ID da Aeronave *</Label>
          <Input id="aeronave_id" type="number" placeholder="ID da Aeronave" value={formData.aeronave_id || ''} onChange={handleChange} />
        </div>
        
        <div>
          <Label htmlFor="nome">Nome da Peça *</Label>
          <Input id="nome" placeholder="Ex: Motor Turbofan" value={formData.nome} onChange={handleChange} />
        </div>

        <div className="flex gap-4">
            <div className="flex-1">
                <Label>Tipo *</Label>
                <Select value={formData.tipo} onValueChange={(v: string) => handleSelectChange(v, 'tipo')}>
                    <SelectTrigger id="tipo">
                      <SelectValue placeholder="Selecione o Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NACIONAL">NACIONAL</SelectItem>
                      <SelectItem value="IMPORTADA">IMPORTADA</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="flex-1">
                <Label htmlFor="fornecedor">Fornecedor</Label>
                <Input id="fornecedor" placeholder="Ex: Rolls-Royce" value={formData.fornecedor} onChange={handleChange} />
            </div>
        </div>
        
        <div>
            <Label>Status *</Label>
            <Select value={formData.status} onValueChange={(v: string) => handleSelectChange(v, 'status')}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Selecione o Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EM_PRODUCAO">EM PRODUÇÃO</SelectItem>
                  <SelectItem value="EM_TRANSPORTE">EM TRANSPORTE</SelectItem>
                  <SelectItem value="PRONTA">PRONTA</SelectItem>
                </SelectContent>
            </Select>
        </div>

        <div>
          <Label htmlFor="observacoes">Observações</Label>
          <Textarea id="observacoes" placeholder="Observações e detalhes sobre a peça" value={formData.observacoes} onChange={handleChange} />
        </div>
      </div>
    </BaseModal>
  );
}