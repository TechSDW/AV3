import { Request, Response } from 'express';
import { AeronaveService } from '../services/AeronaveService';

const aeronaveService = new AeronaveService();

const ALL_AIRCRAFT_COLUMNS = [
    'id', 
    'codigo', 
    'modelo', 
    'tipo', 
    'capacidade', 
    'alcance_km', 
    'cliente_nome'
];
const RELATION_COLUMNS = ['pecas_associadas', 'etapas_associadas'];

class CustomError extends Error {
    statusCode?: number;
    code?: string;
}

export class AeronaveController {
    async create(req: Request, res: Response): Promise<Response> {
        try {
            const newId = await aeronaveService.create(req.body);
            return res.status(201).json({ id: newId, message: 'Aeronave criada com sucesso.' });
        } catch (error) {
            console.error('Erro ao criar aeronave:', error);
            
            const customError = error as CustomError; 
            
            if (customError.statusCode) {
                return res.status(customError.statusCode).json({ error: customError.message });
            }
            if (customError.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Código da aeronave já existe, pois deve ser único.' });
            }

            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        try {
             const aeronaves = await aeronaveService.findAll();
             return res.status(200).json(aeronaves);
         } catch (error) {
             console.error('Erro ao buscar aeronaves:', error);
             return res.status(500).json({ error: 'Erro interno do servidor.' });
         }
    }
        
    async findById(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const aeronave = await aeronaveService.findById(id);
            if (!aeronave) {
                return res.status(404).json({ error: 'Aeronave não encontrada.' });
            }
            return res.status(200).json(aeronave);
        } catch (error) {
             return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }
    
    async update(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }
        try {
            const success = await aeronaveService.update(id, req.body);
            if (success) {
                return res.status(200).json({ message: 'Aeronave atualizada com sucesso.' });
            }
            return res.status(404).json({ error: 'Aeronave não encontrada ou nenhum dado para atualizar.' });
        } catch (error) {
             const customError = error as CustomError; 
             if (customError.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Código da aeronave já existe, pois deve ser único.' });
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
            const success = await aeronaveService.delete(id);
            if (success) {
                return res.status(204).send();
            }
            return res.status(404).json({ error: 'Aeronave não encontrada.' });
        } catch (error) {
             const customError = error as CustomError;
             if (customError.code === 'ER_ROW_IS_REFERENCED_2') {
                 return res.status(409).json({ error: 'Não é possível excluir: A aeronave está designada a uma Etapa.' });
             }
             return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    }

async getReport(req: Request, res: Response): Promise<Response> {
        try {
            const requestedColumns: string[] = [];
            
            for (const column of ALL_AIRCRAFT_COLUMNS) {
                if (req.query[column] === 'true') {
                    requestedColumns.push(column);
                }
            }
            for (const column of RELATION_COLUMNS) {
                if (req.query[column] === 'true') {
                    requestedColumns.push(column);
                }
            }

            if (requestedColumns.length === 0) {
                return res.status(400).json({ error: 'Nenhuma coluna principal ou de relação selecionada.' });
            }

            const baseColumns = requestedColumns.filter(col => ALL_AIRCRAFT_COLUMNS.includes(col));
            const relationColumns = requestedColumns.filter(col => RELATION_COLUMNS.includes(col));

            if (baseColumns.length === 0) {
                 baseColumns.push('id');
            }

            const reportData = await aeronaveService.report(baseColumns, relationColumns);
            const finalColumns = [...baseColumns, ...relationColumns].filter((v, i, a) => a.indexOf(v) === i);
            
            const header = finalColumns.join('\t');
            const body = reportData.map(row => {
                const values = finalColumns.map(column => {
                    const value = row[column as keyof (typeof row)] || 'N/A';
                    return String(value).replace(/[\r\n\t]/g, ' '); 
                });
                return values.join('\t');
            }).join('\n');

            const reportContent = `${header}\n${body}`;

            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="relatorio_detalhado_aeronaves.txt"');
            
            return res.status(200).send(reportContent);

        } catch (error) {
            console.error('Erro ao gerar relatório detalhado:', error);
            return res.status(500).json({ error: 'Erro interno do servidor ao gerar o relatório.' });
        }
    }
}