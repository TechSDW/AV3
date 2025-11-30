import pool from '../config/database';
import { Etapa } from '../types/types';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export class EtapaService {
    async create(etapaData: Omit<Etapa, 'id'>): Promise<number> {
        const { aeronave_id, nome, ordem_etapa, status } = etapaData;
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO etapa (aeronave_id, nome, ordem_etapa, status) 
             VALUES (?, ?, ?, ?)`,
            [aeronave_id, nome, ordem_etapa, status]
        );
        return result.insertId;
    }

    async findAll(): Promise<Etapa[]> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM etapa');
        return rows as Etapa[];
    }

    async findById(id: number): Promise<Etapa | undefined> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM etapa WHERE id = ?', [id]);
        return (rows.length > 0 ? rows[0] : undefined) as Etapa | undefined;
    }

    async update(id: number, etapaData: Partial<Etapa>): Promise<boolean> {
        const keys = Object.keys(etapaData).filter(key => etapaData[key as keyof Partial<Etapa>] !== undefined);

        const fields = keys.map(key => `${key} = ?`).join(', ');
        const values = keys.map(key => etapaData[key as keyof Partial<Etapa>]);

        if (fields.length === 0) return false;

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE etapa SET ${fields} WHERE id = ?`,
            [...values, id]
        );
        return result.affectedRows > 0;
    }

    async delete(id: number): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>('DELETE FROM etapa WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}