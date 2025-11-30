import pool from '../config/database';
import { Peca } from '../types/types';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export class PecaService {
    async create(pecaData: Omit<Peca, 'id'>): Promise<number> {
        const { aeronave_id, nome, tipo, fornecedor, status, observacoes } = pecaData;
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO peca (aeronave_id, nome, tipo, fornecedor, status, observacoes) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [aeronave_id, nome, tipo, fornecedor, status, observacoes]
        );
        return result.insertId;
    }

    async findAll(): Promise<Peca[]> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM peca');
        return rows as Peca[];
    }

    async findById(id: number): Promise<Peca | undefined> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM peca WHERE id = ?', [id]);
        return (rows.length > 0 ? rows[0] : undefined) as Peca | undefined;
    }

    async update(id: number, pecaData: Partial<Peca>): Promise<boolean> {
        const keys = Object.keys(pecaData).filter(key => pecaData[key as keyof Partial<Peca>] !== undefined);

        const fields = keys.map(key => `${key} = ?`).join(', ');
        const values = keys.map(key => pecaData[key as keyof Partial<Peca>]);

        if (fields.length === 0) return false;

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE peca SET ${fields} WHERE id = ?`,
            [...values, id]
        );
        return result.affectedRows > 0;
    }

    async delete(id: number): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>('DELETE FROM peca WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}