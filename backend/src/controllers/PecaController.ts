import { Request, Response } from 'express';
import { PecaService } from '../services/PecaService';

const pecaService = new PecaService();

class CustomError extends Error {
    statusCode?: number;
    code?: string;
}

export class PecaController {
    async create(req: Request, res: Response): Promise<Response> {
        try {
            const newId = await pecaService.create(req.body);
            return res.status(201).json({ id: newId, message: 'Peça criada com sucesso.' });
        } catch (error) {
            console.error('Erro ao criar peça:', error);
            const customError = error as CustomError;
            
            if (customError.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({ error: 'ID de Aeronave não encontrado.' });
            }
            
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        try {
            const pecas = await pecaService.findAll();
            return res.status(200).json(pecas);
        } catch (error) {
            console.error('Erro ao buscar peças:', error);
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
    
    async findById(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
             return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const peca = await pecaService.findById(id);
            if (!peca) {
                return res.status(404).json({ error: 'Peça não encontrada.' });
            }
            return res.status(200).json(peca);
        } catch (error) {
            console.error('Erro ao buscar peça por ID:', error);
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
    
    async update(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const success = await pecaService.update(id, req.body);
            if (success) {
                return res.status(200).json({ message: 'Peça atualizada com sucesso.' });
            }
            // 404 se a peça não existir
            return res.status(404).json({ error: 'Peça não encontrada.' });
        } catch (error) {
            console.error('Erro ao atualizar peça:', error);
            const customError = error as CustomError;

            if (customError.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({ error: 'ID de Aeronave fornecido para atualização não existe.' });
            }
            
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async delete(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const success = await pecaService.delete(id);
            if (success) {
                return res.status(204).send();
            }
            return res.status(404).json({ error: 'Peça não encontrada.' });
        } catch (error) {
            console.error('Erro ao deletar peça:', error);
            const customError = error as CustomError;
            if (customError.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(409).json({ error: 'Não é possível excluir: A peça está em uso ou associada a um registro de estoque.' });
            }
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
}