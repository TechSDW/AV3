import { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import BaseModal from '../globals/baseModal';
import { useAeronave } from '../../hooks/useAeronave'; 

type AeronaveType = 'COMERCIAL' | 'MILITAR';

type CreateAeronavePayload = {
    codigo: string;       
    modelo: string;
    tipo: AeronaveType;
    capacidade: number;
    alcance_km: number;
    cliente_nome: string;
};

type CreateModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function CreateAeronaveModal({ isOpen, onClose }: CreateModalProps) {
  const { handleCreate, error, isLoadingList } = useAeronave();

  const [formData, setFormData] = useState<CreateAeronavePayload>({
    codigo: '',
    modelo: '',
    tipo: 'COMERCIAL',
    capacidade: 0,
    alcance_km: 0,
    cliente_nome: '',
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: id === 'capacidade' || id === 'alcance_km' ? Number(value) : value,
    }));
    setLocalError(null);
  };
  
  const handleSelectChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      tipo: value as AeronaveType,
    }));
    setLocalError(null);
  };

  const resetForm = () => {
    setFormData({
      codigo: '',
      modelo: '',
      tipo: 'COMERCIAL',
      capacidade: 0,
      alcance_km: 0,
      cliente_nome: '',
    });
    setLocalError(null);
  };

  const handleConfirm = async () => {
    if (!formData.codigo || !formData.modelo || !formData.cliente_nome || formData.capacidade <= 0 || formData.alcance_km <= 0) {
      setLocalError("Por favor, preencha todos os campos corretamente.");
      return;
    }

    const success = await handleCreate(formData);

    if (success) {
      alert('Aeronave criada com sucesso!');
      resetForm();
      onClose();
    } else {
      setLocalError(error || 'Falha ao cadastrar: Verifique o código (deve ser único) e tente novamente.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={() => { resetForm(); onClose(); }}
      title="Cadastrar Nova Aeronave"
      actionButtonText={isLoadingList ? "Carregando..." : "Cadastrar"}
      onConfirm={handleConfirm}
      disabled={isLoadingList} 
    >
      <div className="space-y-4">
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}
        
        <div>
          <Label htmlFor="codigo">Código (Matrícula Única) *</Label>
          <Input id="codigo" placeholder="Ex: PT-ABC" value={formData.codigo} onChange={handleChange} />
        </div>
        
        <div>
          <Label htmlFor="modelo">Modelo *</Label>
          <Input id="modelo" placeholder="Ex: Boeing 737" value={formData.modelo} onChange={handleChange} />
        </div>

        <div>
          <Label htmlFor="cliente_nome">Cliente/Proprietário *</Label>
          <Input id="cliente_nome" placeholder="Ex: Latam Airlines" value={formData.cliente_nome} onChange={handleChange} />
        </div>
        
        <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="capacidade">Capacidade (Passageiros) *</Label>
              <Input id="capacidade" type="number" placeholder="0" value={formData.capacidade || ''} onChange={handleChange} />
            </div>
            <div className="flex-1">
              <Label htmlFor="alcance_km">Alcance (KM) *</Label>
              <Input id="alcance_km" type="number" placeholder="0" value={formData.alcance_km || ''} onChange={handleChange} />
            </div>
        </div>

        <div>
          <Label>Tipo *</Label>
          <Select value={formData.tipo} onValueChange={handleSelectChange}>
            <SelectTrigger id="tipo">
              <SelectValue placeholder="Selecione o Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="COMERCIAL">COMERCIAL</SelectItem>
              <SelectItem value="MILITAR">MILITAR</SelectItem>
            </SelectContent>
          </Select>
        </div>

      </div>
    </BaseModal>
  );
}