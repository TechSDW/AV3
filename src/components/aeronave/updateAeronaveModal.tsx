import { useState, useEffect } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '../ui/select';
import BaseModal from '../globals/baseModal';
import { Loader2 } from 'lucide-react'; 
import { useFuncionario } from '../../hooks/useFuncionario';
import { Funcionario } from '../../types/types'; 

type NivelPermissao = Funcionario['nivel_permissao'];

type UpdateModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

type EditFormState = Partial<Omit<Funcionario, 'senha'>> & { 
    id: number | null;
    senha?: string;
};

export default function UpdateFuncionarioModal({ isOpen, onClose }: UpdateModalProps) {
    const { handleReadOne, handleUpdate } = useFuncionario();
    const [searchId, setSearchId] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);
    const [funcionarioOriginal, setFuncionarioOriginal] = useState<Omit<Funcionario, 'senha'> | null>(null);
    const [formState, setFormState] = useState<EditFormState>({ id: 0 });

    const handleSearch = async () => {
        setLocalError(null);
        setFuncionarioOriginal(null);
        setFormState({ id: 0 });

        const id = parseInt(searchId);

        if (isNaN(id) || searchId.trim() === '') {
            setLocalError('Por favor, digite um ID válido.');
            return;
        }

        setIsSearching(true);
        try {
            const data = await handleReadOne(id); 
            
            if (data) {
                const { senha, ...restData } = data; 
                
                setFuncionarioOriginal(restData);
                setFormState({ ...restData, id: data.id, senha: '' }); // Limpa o campo senha do form
            } else {
                setLocalError(`Funcionário ID ${searchId} não encontrado.`);
            }
        } catch (err: any) {
            setLocalError(err.message || 'Erro ao buscar dados do funcionário.');
        } finally {
            setIsSearching(false);
        }
    };
    
    const handleConfirmUpdate = async () => {
        if (!funcionarioOriginal || !formState.id) return;
        
        setLocalError(null);
        setIsUpdating(true);
    
        const payload: Partial<Omit<Funcionario, 'id'>> = {};
        
        if (formState.nome !== funcionarioOriginal.nome && formState.nome !== undefined) {
            payload.nome = formState.nome;
        }
        
        if (formState.nivel_permissao && formState.nivel_permissao !== funcionarioOriginal.nivel_permissao) {
            payload.nivel_permissao = formState.nivel_permissao;
        }
        
        if (formState.cpf && formState.cpf !== funcionarioOriginal.cpf) {
            payload.cpf = formState.cpf;
        }
        
        const novoTelefone = formState.telefone === '' ? null : formState.telefone;
        if (novoTelefone !== funcionarioOriginal.telefone) {
            payload.telefone = novoTelefone;
        }
        
        const novoEndereco = formState.endereco === '' ? null : formState.endereco;
        if (novoEndereco !== funcionarioOriginal.endereco) {
            payload.endereco = novoEndereco;
        }
        
        if (formState.usuario && formState.usuario !== funcionarioOriginal.usuario) {
            payload.usuario = formState.usuario;
        }
        
        if (formState.senha && formState.senha.length > 0) {
            payload.senha = formState.senha; 
        }

        if (Object.keys(payload).length === 0) {
            setLocalError('Nenhuma alteração detectada para salvar.');
            setIsUpdating(false);
            return;
        }

        try {
            const success = await handleUpdate(formState.id, payload);

            if (success) {
                alert(`Funcionário ID ${formState.id} atualizado com sucesso!`);
                onClose();
            } else {
                setLocalError('Falha ao atualizar. Verifique os dados ou o console.');
            }
        } catch (err: any) {
            setLocalError(err.message || 'Erro de rede ou servidor ao atualizar.');
        } finally {
            setIsUpdating(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            setSearchId('');
            setFuncionarioOriginal(null);
            setFormState({ id: 0 });
            setLocalError(null);
        }
    }, [isOpen]);
    
    const handleChange = (key: keyof EditFormState, value: string | null) => {
        setFormState(prev => ({
            ...prev,
            [key]: value
        }));
    };
    
    const actionFunction = funcionarioOriginal ? handleConfirmUpdate : handleSearch;
    const actionText = isSearching ? 
        <Loader2 className="animate-spin w-4 h-4" /> : 
        (funcionarioOriginal ? 
            (isUpdating ? <Loader2 className="animate-spin w-4 h-4" /> : "Salvar Alterações") : 
            "Buscar Funcionário");

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={funcionarioOriginal ? `Editando Funcionário ID ${funcionarioOriginal.id}` : "Atualizar Funcionário"}
            actionButtonText={actionText}
            onConfirm={actionFunction}
            disabled={isSearching || isUpdating}
        >
            <div className="space-y-4">
                {localError && (
                    <div className="p-3 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded">
                        {localError}
                    </div>
                )}

                {/* PASSO 1: BUSCA */}
                {!funcionarioOriginal && (
                    <div className="mb-6">
                        <Label htmlFor="id-search">ID do Funcionário a ser Atualizado</Label>
                        <Input 
                            id="id-search" 
                            placeholder="Digite o ID" 
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !isSearching) handleSearch();
                            }}
                            disabled={isSearching}
                        />
                    </div>
                )}
                
                {funcionarioOriginal && (
                    <div className="space-y-4 pt-2">
                            <p className='font-medium text-sm text-gray-700'>
                                ID: **{funcionarioOriginal.id}** | CPF: **{funcionarioOriginal.cpf}**
                            </p>
                            
                        <div>
                            <Label htmlFor="nome">Nome Completo</Label>
                            <Input 
                                id="nome" 
                                placeholder="Nome Completo" 
                                value={formState.nome || ''} 
                                onChange={(e) => handleChange('nome', e.target.value)}
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="usuario">E-mail (Usuário)</Label>
                            <Input 
                                id="usuario" 
                                placeholder="Email" 
                                value={formState.usuario || ''} 
                                onChange={(e) => handleChange('usuario', e.target.value)}
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="telefone">Telefone</Label>
                            <Input 
                                id="telefone" 
                                placeholder="(XX) XXXXX-XXXX" 
                                value={formState.telefone || ''} 
                                onChange={(e) => handleChange('telefone', e.target.value)}
                            />
                        </div>

                         <div>
                            <Label htmlFor="endereco">Endereço</Label>
                            <Input 
                                id="endereco" 
                                placeholder="Rua, Número, Bairro, Cidade" 
                                value={formState.endereco || ''} 
                                onChange={(e) => handleChange('endereco', e.target.value)}
                            />
                        </div>

                        <div>
                            <Label htmlFor="senha">Nova Senha (Deixe vazio para manter a atual)</Label>
                            <Input 
                                id="senha" 
                                type="password"
                                placeholder="********" 
                                value={formState.senha || ''} 
                                onChange={(e) => handleChange('senha', e.target.value)}
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="nivel_permissao">Nível de Permissão</Label>
                            <Select 
                                value={formState.nivel_permissao || ''} 
                                onValueChange={(value: string) => handleChange('nivel_permissao', value as NivelPermissao)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione o novo nível" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ADMINISTRADOR">Administrador</SelectItem>
                                    <SelectItem value="ENGENHEIRO">Engenheiro</SelectItem>
                                    <SelectItem value="OPERADOR">Operador</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                    </div>
                )}
            </div>
        </BaseModal>
    );
}