import { Request, Response } from 'express';
import { FuncionarioService } from '../services/FuncionarioService';
import { Funcionario } from '../types/types';

const ALL_EMPLOYEE_COLUMNS = [
    'id',
    'nome',
    'cpf',
    'telefone',
    'endereco',
    'usuario',
    'nivel_permissao'
];

const RELATION_COLUMNS = ['etapas_designadas'];

const funcionarioService = new FuncionarioService();

type FuncionarioInput = Omit<Funcionario, 'id'>;

export class FuncionarioController {
    async handleLogin(req: Request, res: Response): Promise<Response> {
        const { usuario, senha } = req.body;

        if (!usuario || !senha) {
            return res.status(400).json({ success: false, message: 'Usuário e senha são obrigatórios.' });
        }

        try {
            const isAuthenticated = await funcionarioService.login(usuario, senha);

            if (isAuthenticated) {
                return res.status(200).json({ success: true, message: 'Login bem-sucedido.' });
            } else {
                return res.status(401).json({ success: false, message: 'Credenciais inválidas.' });
            }
        } catch (error) {
            return res.status(500).json({ success: false, message: 'Erro interno do servidor durante o login.' });
        }
    }

    async create(req: Request, res: Response): Promise<Response> {
        const funcionarioData: FuncionarioInput = req.body as FuncionarioInput;

        const requiredFields = ['nome', 'cpf', 'usuario', 'senha', 'nivel_permissao'];

        for (const field of requiredFields) {
            const value = funcionarioData[field as keyof FuncionarioInput];

            if (!value || (typeof value === 'string' && value.trim() === '')) {
                return res.status(400).json({
                    error: `Campo obrigatório ausente: ${field}.`
                });
            }
        }

        try {
            const newId = await funcionarioService.create(funcionarioData);
            return res.status(201).json({ id: newId, message: 'Funcionário criado com sucesso.' });
        } catch (error: any) {
            if (error?.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Nome de usuário ou CPF já existe.' });
            }

            if (error?.code === 'ER_BAD_NULL_ERROR' || error?.code === 'ER_NO_DEFAULT_FOR_FIELD') {
                return res.status(400).json({
                    error: 'Dados incompletos ou formato inválido. Verifique se todos os campos obrigatórios foram preenchidos.'
                });
            }

            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        try {
            const funcionarios = await funcionarioService.findAll();
            return res.status(200).json(funcionarios);
        } catch (error) {
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        try {
            const funcionario = await funcionarioService.findById(id);
            if (!funcionario) {
                return res.status(404).json({ error: 'Funcionário não encontrado.' });
            }
            return res.status(200).json(funcionario);
        } catch (error) {
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        try {
            const success = await funcionarioService.update(id, req.body as Partial<FuncionarioInput>);
            if (success) {
                return res.status(200).json({ message: 'Funcionário atualizado com sucesso.' });
            }
            return res.status(404).json({ error: 'Funcionário não encontrado ou erro de ID.' });
        } catch (error: any) {
            if (error?.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Nome de usuário ou CPF já existe.' });
            }

            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async delete(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        try {
            const success = await funcionarioService.delete(id);
            if (success) {
                return res.status(204).send();
            }
            return res.status(404).json({ error: 'Funcionário não encontrado.' });
        } catch (error: any) {
            if (error?.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(409).json({ error: 'Não é possível excluir: Funcionário está designado a uma Etapa.' });
            }
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async getReport(req: Request, res: Response): Promise<Response> {
        try {
            const requestedColumns: string[] = [];
            const relationColumns: string[] = [];

            for (const column of ALL_EMPLOYEE_COLUMNS) {
                if (column !== 'senha' && req.query[column] === 'true') {
                    requestedColumns.push(column);
                }
            }

            for (const column of RELATION_COLUMNS) {
                if (req.query[column] === 'true') {
                    relationColumns.push(column);
                }
            }

            let baseColumns = requestedColumns.filter(col => ALL_EMPLOYEE_COLUMNS.includes(col));

            if (baseColumns.length === 0) {
                if (relationColumns.length > 0) {
                    baseColumns.push('id');
                } else {
                    return res.status(400).json({ error: 'Nenhuma coluna principal ou de relação selecionada.' });
                }
            }

            const reportData = await funcionarioService.generateReport(baseColumns, relationColumns);

            const finalColumns = [...baseColumns, ...relationColumns].filter((v, i, a) => a.indexOf(v) === i);

            const header = finalColumns.join('\t');

            const body = reportData
                .map(row => {
                    const values = finalColumns.map(column => {
                        const value = row[column as keyof typeof row] || 'N/A';
                        return String(value).replace(/[\r\n\t]/g, ' ');
                    });
                    return values.join('\t');
                })
                .join('\n');

            const reportContent = `${header}\n${body}`;

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="relatorio_funcionarios_detalhado.txt"');

            return res.status(200).send(reportContent);
        } catch (error) {
            return res.status(500).json({ error: 'Erro interno do servidor ao gerar o relatório.' });
        }
    }
}