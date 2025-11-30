import { Request, Response } from 'express';
import { EtapaService } from '../services/EtapaService';

const etapaService = new EtapaService();

class CustomError extends Error {
    statusCode?: number;
    code?: string;
}

export class EtapaController {
    async create(req: Request, res: Response): Promise<Response> {
        try {
            const newId = await etapaService.create(req.body);
            return res.status(201).json({ id: newId, message: 'Etapa criada com sucesso.' });
        } catch (error) {
            console.error('Erro ao criar etapa:', error);
            const customError = error as CustomError;
            
            if (customError.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({ error: 'ID de Aeronave não encontrado ou inválido.' });
            }
            
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        try {
            const etapas = await etapaService.findAll();
            return res.status(200).json(etapas);
        } catch (error) {
            console.error('Erro ao buscar etapas:', error);
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
    
    async findById(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
             return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const etapa = await etapaService.findById(id);
            if (!etapa) {
                return res.status(404).json({ error: 'Etapa não encontrada.' });
            }
            return res.status(200).json(etapa);
        } catch (error) {
            console.error('Erro ao buscar etapa por ID:', error);
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
    
    async update(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const success = await etapaService.update(id, req.body);
            if (success) {
                return res.status(200).json({ message: 'Etapa atualizada com sucesso.' });
            }

            return res.status(404).json({ error: 'Etapa não encontrada.' });
        } catch (error) {
            console.error('Erro ao atualizar etapa:', error);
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
            const success = await etapaService.delete(id);
            if (success) {
                return res.status(204).send();
            }
            return res.status(404).json({ error: 'Etapa não encontrada.' });
        } catch (error) {
            console.error('Erro ao deletar etapa:', error);
            const customError = error as CustomError;

            if (customError.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(409).json({ error: 'Não é possível excluir: A etapa possui designações de funcionários ativas.' });
            }
            
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
}