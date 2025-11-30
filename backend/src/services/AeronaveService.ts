import pool from '../config/database';
import { Aeronave } from '../types/types';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export class AeronaveService {
    async create(aeronaveData: Omit<Aeronave, 'id'>): Promise<number> {
        const { codigo, modelo, tipo, capacidade, alcance_km, cliente_nome } = aeronaveData;
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO aeronave (codigo, modelo, tipo, capacidade, alcance_km, cliente_nome) VALUES (?, ?, ?, ?, ?, ?)',
            [codigo, modelo, tipo, capacidade, alcance_km, cliente_nome]
        );
        return result.insertId;
    }

    async findAll(): Promise<Aeronave[]> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM aeronave');
        return rows as Aeronave[];
    }

    async findById(id: number): Promise<Aeronave | undefined> {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM aeronave WHERE id = ?', [id]);
        return (rows.length > 0 ? rows[0] : undefined) as Aeronave | undefined;
    }

    async update(id: number, aeronaveData: Partial<Aeronave>): Promise<boolean> {
        const keys = Object.keys(aeronaveData).filter(key => aeronaveData[key as keyof Partial<Aeronave>] !== undefined);

        const fields = keys.map(key => `${key} = ?`).join(', ');
        const values = keys.map(key => aeronaveData[key as keyof Partial<Aeronave>]);

        if (fields.length === 0) return false;

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE aeronave SET ${fields} WHERE id = ?`,
            [...values, id]
        );
        return result.affectedRows > 0;
    }

    async delete(id: number): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>('DELETE FROM aeronave WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

async report(baseColumns: string[], relationColumns: string[]): Promise<RowDataPacket[]> {
        const uniqueBaseColumns = Array.from(new Set(['id', ...baseColumns]));

        let selectParts: string[] = [];
        
        const baseSelect = uniqueBaseColumns.map(col => `a.${col}`);
        selectParts.push(...baseSelect);

        const pecasColumns = "GROUP_CONCAT(DISTINCT p.nome SEPARATOR ' | ') AS pecas_associadas";
        const etapasColumns = "GROUP_CONCAT(DISTINCT CONCAT(e.nome, ' (', e.status, ')') ORDER BY e.ordem_etapa SEPARATOR ' | ') AS etapas_associadas";
        
        if (relationColumns.includes('pecas_associadas')) {
            selectParts.push(pecasColumns);
        }
        if (relationColumns.includes('etapas_associadas')) {
            selectParts.push(etapasColumns);
        }

        if (selectParts.length === 1 && selectParts[0] === 'a.id') {
            return [];
        }

        const selectSql = selectParts.join(', ');
        const groupBySql = uniqueBaseColumns.map(col => `a.${col}`).join(', ');

        const finalQuery = `
            SELECT 
                ${selectSql}
            FROM aeronave a
            LEFT JOIN peca p ON a.id = p.aeronave_id
            LEFT JOIN etapa e ON a.id = e.aeronave_id
            GROUP BY ${groupBySql}
            ORDER BY a.id
        `;

        const [rows] = await pool.query<RowDataPacket[]>(finalQuery);
        return rows;
    }
}