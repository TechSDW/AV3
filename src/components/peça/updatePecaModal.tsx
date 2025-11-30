import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import BaseModal from '../globals/baseModal';
import { useState, useEffect } from 'react';
import { usePeca } from '../../hooks/usePeca'; 
import { Peca } from '../../types/types'; 
import { Button } from "../ui/button";
import { Search } from "lucide-react";

type UpdateModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function UpdatePecaModal({ isOpen, onClose }: UpdateModalProps) {
  const { handleReadOne, handleUpdate, error } = usePeca();
  
  const [targetId, setTargetId] = useState('');
  const [peca, setPeca] = useState<Peca | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  
  const [updateData, setUpdateData] = useState<Partial<Peca>>({});
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setTargetId('');
      setPeca(null);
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
      setPeca(result);
      setUpdateData(result);
    } else {
      setPeca(null);
      setUpdateData({});
      setLocalError(error || `Peça com ID ${targetId} não encontrada.`);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    const newValue: string | number = id === 'aeronave_id' ? Number(value) : value;

    setUpdateData(prev => ({
      ...prev,
      [id]: newValue,
    }));
    setLocalError(null);
  };
  
  const handleSelectChange = (value: string, field: 'tipo' | 'status') => {
    setUpdateData(prev => ({
      ...prev,
      [field]: value,
    }));
    setLocalError(null);
  };

  const handleConfirm = async () => {
    if (!peca) return;
    
    setLocalError(null);
    
    const dataToUpdate: Partial<Peca> = {};
    let changed = false;

    for (const key in updateData) {
      const k = key as keyof Peca;
      const newValue = updateData[k];
      const oldValue = peca[k];
      
      if (newValue !== oldValue) {    
        if (k === 'fornecedor' || k === 'observacoes') {
          if (newValue === '' || newValue === null) {
            dataToUpdate[k] = null as any; 
          } else {
            dataToUpdate[k] = newValue as any; 
          }
        } else if (k === 'aeronave_id') {
          dataToUpdate[k] = newValue as any;
        } else {
          dataToUpdate[k] = newValue as any; 
        }

        changed = true;
      }
    }

    if (!changed) {
      setLocalError("Nenhum dado foi alterado.");
      return;
    }

    const success = await handleUpdate(peca.id, dataToUpdate);

    if (success) {
      alert('Peça atualizada com sucesso!');
      onClose();
    } else {
      setLocalError(error || 'Falha ao atualizar: Verifique os dados e tente novamente.');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Atualizar Peça Existente"
      actionButtonText="Salvar Alterações"
      onConfirm={handleConfirm}
      disabled={!peca || isSearching}
    >
      <div className="space-y-4">
        {(localError || error) && <p className="text-red-500 font-medium">{localError || error}</p>}

        <div className="mb-6 border-b pb-4">
          <Label htmlFor="id-search">ID da Peça a ser Atualizada</Label>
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

        {peca && (
          <div className="space-y-4">
            <p className="font-semibold text-green-600">Peça ID {peca.id} Encontrada: {peca.nome}</p>
            
            <div>
              <Label htmlFor="aeronave_id">ID da Aeronave Associada</Label>
              <Input id="aeronave_id" type="number" value={updateData.aeronave_id || ''} onChange={handleChange} />
            </div>

            <div>
              <Label htmlFor="nome">Nome da Peça</Label>
              <Input id="nome" value={updateData.nome || ''} onChange={handleChange} />
            </div>
            
            <div className="flex gap-4">
              <div className="flex-1">
                <Label>Tipo</Label>
                <Select value={updateData.tipo} onValueChange={(v: string) => handleSelectChange(v, 'tipo')}>
                  <SelectTrigger id="tipo-update">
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
                <Input id="fornecedor" value={updateData.fornecedor || ''} onChange={handleChange} />
              </div>
            </div>

            <div>
              <Label>Status</Label>
              <Select value={updateData.status} onValueChange={(v: string) => handleSelectChange(v, 'status')}>
                <SelectTrigger id="status-update">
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
              <Textarea id="observacoes" value={updateData.observacoes || ''} onChange={handleChange} />
            </div>
          </div>
        )}
      </div>
    </BaseModal>
  );
}
