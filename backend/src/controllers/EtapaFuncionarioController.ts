import { Request, Response } from 'express';
import { EtapaFuncionarioService } from '../services/EtapaFuncionarioService';

const etapaFuncionarioService = new EtapaFuncionarioService();

class CustomError extends Error {
    statusCode?: number;
    code?: string;
}

export class EtapaFuncionarioController {

    async create(req: Request, res: Response): Promise<Response> {
        try {
            const newId = await etapaFuncionarioService.create(req.body);
            return res.status(201).json({ id: newId, message: 'Funcionário designado à etapa com sucesso.' });
        } catch (error) {
            console.error('Erro ao designar funcionário:', error);
            
            const customError = error as CustomError; 
            
            if (customError.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Funcionário já está designado para esta etapa.' });
            }
            if (customError.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({ error: 'ID de Etapa ou Funcionário inválido.' });
            }
            
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        try {
            const designacoes = await etapaFuncionarioService.findAll();
            return res.status(200).json(designacoes);
        } catch (error) {
            console.error('Erro ao buscar designações:', error);
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
    
    async findById(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
             return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const designacao = await etapaFuncionarioService.findById(id);
            if (!designacao) {
                return res.status(404).json({ error: 'Designação não encontrada.' });
            }
            return res.status(200).json(designacao);
        } catch (error) {
             console.error('Erro ao buscar designação:', error);
             return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
        
    async delete(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
             return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const success = await etapaFuncionarioService.delete(id);
            if (success) {
                return res.status(204).send();
            }
            return res.status(404).json({ error: 'Designação não encontrada.' });
        } catch (error) {
             console.error('Erro ao deletar designação:', error);
             return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
}