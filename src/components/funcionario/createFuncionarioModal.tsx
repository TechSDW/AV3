import React, { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import BaseModal from '../globals/baseModal';
import { useFuncionario } from '../../hooks/useFuncionario'; 
import { Funcionario } from '../../types/types';

type FuncionarioPayload = Omit<Funcionario, 'id'>;

type CreateFormState = FuncionarioPayload & { 
    confirmarSenha: string;
    telefone: string; 
    endereco: string;
};

const initialFormState: CreateFormState = {
    nome: '',
    cpf: '',
    telefone: '',
    endereco: '',
    usuario: '',
    senha: '',
    confirmarSenha: '',
    nivel_permissao: 'OPERADOR', 
};

type CreateModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea 
        {...props} 
        className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
    />
);

export default function CreateFuncionarioModal({ isOpen, onClose }: CreateModalProps) {
    const { handleCreate } = useFuncionario(); 
    const [formData, setFormData] = useState<CreateFormState>(initialFormState);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const selectValues: Funcionario['nivel_permissao'][] = ['ADMINISTRADOR', 'ENGENHEIRO', 'OPERADOR'];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        const key = id === 'email' ? 'usuario' : id;
        
        if (key in initialFormState) {
            setFormData(prev => ({ ...prev, [key]: value } as CreateFormState));
        }
    };

    const handleSelectChange = (value: string) => {
        setFormData(prev => ({ 
            ...prev, 
            nivel_permissao: value as Funcionario['nivel_permissao'] // Type casting seguro
        }));
    };

    const handleSubmit = async () => {
        setError(null);
        
        if (!formData.nome || !formData.cpf || !formData.usuario || !formData.senha || !formData.nivel_permissao) {
            setError('Por favor, preencha todos os campos obrigatórios (Nome, CPF, E-mail, Senha e Nível de Permissão).');
            return;
        }

        if (formData.senha !== formData.confirmarSenha) {
            setError('A senha e a confirmação de senha não coincidem.');
            return;
        }

        const payload: FuncionarioPayload = {
            nome: formData.nome,
            cpf: formData.cpf,
            telefone: formData.telefone === '' ? null : formData.telefone,
            endereco: formData.endereco === '' ? null : formData.endereco,
            usuario: formData.usuario, 
            senha: formData.senha,
            nivel_permissao: formData.nivel_permissao,
        };

        setIsLoading(true);
        try {
            await handleCreate(payload); 
            
            setFormData(initialFormState); 
            onClose();
        } catch (err: any) {
            console.error('Erro de API ao cadastrar:', err);
            const apiError = err?.response?.data?.message || err.message || 'Erro desconhecido ao cadastrar.';
            setError(apiError);
        } finally {
            setIsLoading(false);
        }
    };

    const isFormValid = formData.nome && formData.cpf && formData.usuario && formData.senha && formData.confirmarSenha && (formData.senha === formData.confirmarSenha);
    const isDisabled = isLoading || !isFormValid;

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title="Cadastrar Funcionário"
            actionButtonText={isLoading ? "Cadastrando..." : "Cadastrar"}
            onConfirm={handleSubmit}
            disabled={isDisabled}
        >
            <div className="space-y-4">
                {error && (
                    <div className="p-3 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="nome">Nome Completo</Label>
                        <Input 
                            id="nome" 
                            placeholder="Ex: Professor Gerson" 
                            value={formData.nome} 
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <Label htmlFor="cpf">CPF</Label>
                        <Input 
                            id="cpf" 
                            placeholder="000.000.000-00" 
                            value={formData.cpf} 
                            onChange={handleChange}
                        />
                    </div>
                    
                    <div className="md:col-span-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input 
                            id="email" 
                            type="email" 
                            placeholder="exemplo@aerocode.com" 
                            value={formData.usuario} 
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <Label htmlFor="senha">Senha</Label>
                        <Input 
                            id="senha" 
                            type="password" 
                            placeholder="••••••••"
                            value={formData.senha} 
                            onChange={handleChange}
                        />
                    </div>

                    <div>
                        <Label htmlFor="confirmarSenha">Confirmar Senha</Label>
                        <Input 
                            id="confirmarSenha" 
                            type="password" 
                            placeholder="••••••••"
                            value={formData.confirmarSenha} 
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <hr className="my-4" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="nivel_permissao">Nível de Permissão</Label>
                        <Select 
                            value={formData.nivel_permissao} 
                            onValueChange={handleSelectChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o Nível" />
                            </SelectTrigger>
                            <SelectContent>
                                {selectValues.map(value => (
                                    <SelectItem key={value} value={value}>
                                        {value.charAt(0) + value.slice(1).toLowerCase()}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="telefone">Telefone</Label>
                        <Input 
                            id="telefone" 
                            placeholder="(00) 00000-0000" 
                            value={formData.telefone} 
                            onChange={handleChange}
                        />
                    </div>
                </div>
                
                <div>
                    <Label htmlFor="endereco">Endereço (Opcional)</Label>
                    <Textarea 
                        id="endereco" 
                        placeholder="Rua, número, bairro e CEP..." 
                        value={formData.endereco} 
                        onChange={handleChange} 
                    />
                </div>
                <p className="text-xs text-gray-500 mt-2">* Campos obrigatórios</p>
            </div>
        </BaseModal>
    );
}