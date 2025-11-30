import mysql, { Pool } from 'mysql2/promise';

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'aaaa',
    database: 'aerocode',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool: Pool = mysql.createPool(dbConfig);

export default pool;