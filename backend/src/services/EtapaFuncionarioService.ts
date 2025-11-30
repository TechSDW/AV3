import pool from '../config/database';
import { EtapaFuncionario } from '../types/types';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export class EtapaFuncionarioService {
    async create(data: Omit<EtapaFuncionario, 'id'>): Promise<number> {
        const { etapa_id, funcionario_id } = data;
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO etapa_funcionario (etapa_id, funcionario_id) 
             VALUES (?, ?)`,
            [etapa_id, funcionario_id]
        );
        return result.insertId;
    }

    async findAll(): Promise<EtapaFuncionario[]> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM etapa_funcionario');
        return rows as EtapaFuncionario[];
    }

    async findById(id: number): Promise<EtapaFuncionario | undefined> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM etapa_funcionario WHERE id = ?', [id]);
        return (rows.length > 0 ? rows[0] : undefined) as EtapaFuncionario | undefined;
    }

    async delete(id: number): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>('DELETE FROM etapa_funcionario WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}