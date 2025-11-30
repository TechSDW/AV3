import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import BaseModal from '../globals/baseModal';
import { useState, useEffect } from 'react';
import { useEtapa } from '../../hooks/useEtapa'; 
import { Etapa } from '../../types/types'; 
import { Button } from "../ui/button";
import { Search } from "lucide-react";

type UpdateModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function UpdateEtapaModal({ isOpen, onClose }: UpdateModalProps) {
  const { handleReadOne, handleUpdate, error } = useEtapa();
  
  const [targetId, setTargetId] = useState('');
  const [etapa, setEtapa] = useState<Etapa | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  
  const [updateData, setUpdateData] = useState<Partial<Etapa>>({});
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setTargetId('');
      setEtapa(null);
      setUpdateData({});
      setLocalError(null);
      setIsSearching(false);
    }
  }, [isOpen]);

  const handleSearch = async () => {
    if (!targetId || isNaN(Number(targetId))) {
      setLocalError('Por favor, digite um ID numérico válido.');
      return;
    }

    setLocalError(null);
    setIsSearching(true);
    
    const result = await handleReadOne(Number(targetId));
    setIsSearching(false);

    if (result) {
      setEtapa(result);
      setUpdateData(result);
    } else {
      setEtapa(null);
      setUpdateData({});
      setLocalError(error || `Etapa com ID ${targetId} não encontrada.`);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    
    let newValue: string | number | undefined = value;
    
    if (id === 'aeronave_id' || id === 'ordem_etapa') {
      newValue = value === '' ? undefined : Number(value); 
    }
    
    setUpdateData(prev => ({
      ...prev,
      [id]: newValue,
    }));
    setLocalError(null);
  };
  
  const handleSelectChange = (value: string, field: keyof Etapa) => {
    setUpdateData(prev => ({
      ...prev,
      [field]: value,
    }));
    setLocalError(null);
  };

  const handleConfirm = async () => {
    if (!etapa) return;
    
    setLocalError(null);
    
    const dataToUpdate: Partial<Etapa> = {};
    let changed = false;
    
    for (const key in updateData) {
      const k = key as keyof Etapa;
      const newValue = updateData[k];
        
      if (newValue === undefined || newValue === null) continue;

      if (etapa.hasOwnProperty(k) && newValue !== etapa[k]) {
        if (typeof newValue === 'number' && etapa[k] === null && newValue === 0) {
          continue;
        }

        dataToUpdate[k] = newValue as any; 
        changed = true;
      }
    }

    if (!changed) {
      setLocalError("Nenhum dado foi alterado.");
      return;
    }

    const success = await handleUpdate(etapa.id, dataToUpdate);

    if (success) {
      alert('Etapa atualizada com sucesso!');
      onClose();
    } else {
      setLocalError(error || 'Falha ao atualizar: Verifique o ID da Aeronave ou se o nome da etapa já está em uso.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Atualizar Etapa"
      actionButtonText="Salvar Alterações"
      onConfirm={handleConfirm}
      disabled={!etapa}
    >
      <div className="space-y-4">
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}

        <div className="mb-6 border-b pb-4">
          <Label htmlFor="id-search">ID da Etapa a ser Atualizada</Label>
          <div className="flex gap-2">
            <Input 
              id="id-search" 
              type="number"
              placeholder="Digite o ID numérico" 
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              disabled={isSearching}
            />
            <Button
              onClick={handleSearch}
              disabled={isSearching || !targetId}
              variant="default"
              className="flex items-center gap-2"
            >
              {isSearching ? (
                "Buscando..."
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Buscar
                </>
              )}
            </Button>
          </div>
        </div>

        {etapa && (
          <div className="space-y-4">
            <p className="font-semibold text-green-600">Etapa ID {etapa.id} Encontrada: {etapa.nome} (Aeronave ID: {etapa.aeronave_id})</p>
            
            <div>
              <Label htmlFor="nome">Nome da Etapa</Label>
              <Input id="nome" value={updateData.nome || ''} onChange={handleChange} />
            </div>
            
            <div>
              <Label>Status</Label>
              <Select value={updateData.status} onValueChange={(v: string) => handleSelectChange(v, 'status')}>
                <SelectTrigger id="status-update">
                  <SelectValue placeholder="Selecione o Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDENTE">PENDENTE</SelectItem>
                  <SelectItem value="ANDAMENTO">EM ANDAMENTO</SelectItem>
                  <SelectItem value="CONCLUIDA">CONCLUÍDA</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="ordem_etapa">Ordem da Etapa (Opcional)</Label>
              <Input 
                id="ordem_etapa" 
                type="number" 
                value={updateData.ordem_etapa ?? etapa.ordem_etapa ?? ''} 
                onChange={handleChange} 
                placeholder="Ordem numérica" 
              />
            </div>

            <div>
              <Label htmlFor="aeronave_id">ID da Aeronave (Opcional)</Label>
              <Input 
                id="aeronave_id" 
                type="number" 
                value={updateData.aeronave_id ?? etapa.aeronave_id ?? ''} 
                onChange={handleChange} 
                placeholder="ID da Aeronave" 
              />
            </div>
          </div>
        )}
      </div>
    </BaseModal>
  );
}