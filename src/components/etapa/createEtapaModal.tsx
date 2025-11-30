import { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import BaseModal from '../globals/baseModal';
import { useEtapa } from '../../hooks/useEtapa';
import { Etapa } from '../../types/types';

type CreateEtapaPayload = Omit<Etapa, 'id' | 'prazo'>;

type CreateModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function CreateEtapaModal({ isOpen, onClose }: CreateModalProps) {
  const { handleCreate, error, isLoadingList } = useEtapa();
  
  const [formData, setFormData] = useState<CreateEtapaPayload>({
    aeronave_id: 0,
    nome: '',
    ordem_etapa: 0,
    status: 'PENDENTE',
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: id === 'aeronave_id' || id === 'ordem_etapa' ? Number(value) : value,
    }));
    setLocalError(null);
  };

  const handleSelectChange = (value: Etapa['status']) => { 
    setFormData(prev => ({
      ...prev,
      status: value,
    }));
    setLocalError(null);
  };

  const resetForm = () => {
    setFormData({
      aeronave_id: 0,
      nome: '',
      ordem_etapa: 0,
      status: 'PENDENTE',
    });
    setLocalError(null);
  };

  const handleConfirm = async () => {
    if (!formData.aeronave_id || !formData.nome) {
      setLocalError("Por favor, preencha o ID da Aeronave e o Nome da Etapa.");
      return;
    }

    const success = await handleCreate(formData);

    if (success) {
      alert('Etapa criada com sucesso!');
      resetForm();
      onClose();
    } else {
      setLocalError(error || 'Falha ao cadastrar: Verifique o ID da Aeronave ou se o nome da etapa está duplicado.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={() => { resetForm(); onClose(); }}
      title="Cadastrar Nova Etapa"
      actionButtonText={isLoadingList ? "Carregando..." : "Cadastrar"}
      onConfirm={handleConfirm}
      disabled={isLoadingList} 
    >
      <div className="space-y-4">
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}
        
        <div>
          <Label htmlFor="aeronave_id">ID da Aeronave *</Label>
          <Input id="aeronave_id" type="number" placeholder="Digite o ID da Aeronave associada" value={formData.aeronave_id || ''} onChange={handleChange} />
        </div>
        
        <div>
          <Label htmlFor="nome">Nome da Etapa *</Label>
          <Input id="nome" placeholder="Ex: Manutenção Preventiva" value={formData.nome} onChange={handleChange} />
        </div>
        
        <div className="flex gap-4">
          <div className="flex-1">
            <Label htmlFor="ordem_etapa">Ordem da Etapa</Label>
            <Input id="ordem_etapa" type="number" placeholder="0" value={formData.ordem_etapa || ''} onChange={handleChange} />
          </div>
        </div>

        <div>
          <Label>Status Inicial *</Label>
          <Select value={formData.status} onValueChange={handleSelectChange}>
            <SelectTrigger id="status">
              <SelectValue placeholder="Selecione o Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDENTE">PENDENTE</SelectItem>
              <SelectItem value="ANDAMENTO">EM ANDAMENTO</SelectItem>
              <SelectItem value="CONCLUIDA">CONCLUÍDA</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </BaseModal>
  );
}