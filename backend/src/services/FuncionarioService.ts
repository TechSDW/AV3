import pool from '../config/database';
import { Funcionario } from '../types/types'; 
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export type FuncionarioOutput = Omit<Funcionario, 'senha'>;

type FuncionarioInput = Omit<Funcionario, 'id'>;

export class FuncionarioService {
    async login(usuario: string, senha: string): Promise<boolean> {
        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT 1 
             FROM funcionario 
             WHERE usuario = ? AND senha = ?`,
            [usuario, senha]
        );

        return rows.length === 1;
    }

    async create(funcionarioData: FuncionarioInput): Promise<number> {
        const { nome, cpf, telefone, endereco, usuario, senha, nivel_permissao } = funcionarioData;

        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO funcionario (nome, cpf, telefone, endereco, usuario, senha, nivel_permissao) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [nome, cpf, telefone, endereco, usuario, senha, nivel_permissao]
        );
        return result.insertId;
    }

    async findAll(): Promise<FuncionarioOutput[]> {
        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT 
                 id, nome, cpf, telefone, endereco, usuario, nivel_permissao 
             FROM 
                 funcionario`
        );
        return rows as FuncionarioOutput[];
    }

    async findById(id: number): Promise<FuncionarioOutput | undefined> {
        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT 
                 id, nome, cpf, telefone, endereco, usuario, nivel_permissao 
             FROM 
                 funcionario 
             WHERE id = ?`, 
            [id]
        );
        return (rows.length > 0 ? rows[0] : undefined) as FuncionarioOutput | undefined;
    }

    async update(id: number, funcionarioData: Partial<FuncionarioInput>): Promise<boolean> {
        const keys = Object.keys(funcionarioData).filter(key => funcionarioData[key as keyof Partial<FuncionarioInput>] !== undefined);

        const fields = keys.map(key => `${key} = ?`).join(', ');
        const values = keys.map(key => funcionarioData[key as keyof Partial<FuncionarioInput>]);

        if (fields.length === 0) return false;

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE funcionario SET ${fields} WHERE id = ?`,
            [...values, id]
        );
        return result.affectedRows > 0;
    }

    async delete(id: number): Promise<boolean> {
        const [result] = await pool.execute<ResultSetHeader>('DELETE FROM funcionario WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    async generateReport(baseColumns: string[], relationColumns: string[]): Promise<RowDataPacket[]> {
        if (baseColumns.length === 0 && relationColumns.length === 0) {
            return [];
        }
        
        const uniqueBaseColumns = Array.from(new Set(['id', ...baseColumns]));
        
        let selectParts: string[] = [];
        let joinSql = '';
        
        const baseSelect = uniqueBaseColumns.map(col => `f.${col}`);
        selectParts.push(...baseSelect);

        if (relationColumns.includes('etapas_designadas')) {
            const etapasColumns = `
                GROUP_CONCAT(
                    DISTINCT CONCAT(e.nome, ' (', e.status, ')') 
                    ORDER BY e.status, e.nome SEPARATOR ' | '
                ) AS etapas_designadas
            `;
            selectParts.push(etapasColumns);
            
            joinSql = `
                LEFT JOIN etapa_funcionario ef ON f.id = ef.funcionario_id
                LEFT JOIN etapa e ON ef.etapa_id = e.id
            `;
        }

        const selectSql = selectParts.join(', ');
        
        const groupBySql = uniqueBaseColumns.map(col => `f.${col}`).join(', ');
        const finalQuery = `
            SELECT 
                ${selectSql}
            FROM funcionario f
            ${joinSql}
            GROUP BY ${groupBySql}
            ORDER BY f.id
        `;

        const [rows] = await pool.query<RowDataPacket[]>(finalQuery);
        return rows;
    }
}