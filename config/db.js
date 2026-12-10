require('dotenv').config();

const { Pool } = require('pg');

const pool = process.env.DATABASE_URL
    ? new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    })
    : new Pool({
        host: 'localhost',
        port: 5432,
        database: 'recetas_db',
        user: 'postgres',
        password: process.env.DB_PASSWORD
    });

module.exports = pool;
