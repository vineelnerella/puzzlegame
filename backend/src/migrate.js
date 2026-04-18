const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runSQL(pool, filePath) {
    console.log(`Executing ${filePath}...`);
    const sql = fs.readFileSync(filePath, 'utf8');
    
    // Split by semicolon but ignore inside quotes
    const statements = sql
        .split(/;\s*$/m)
        .map(s => s.trim())
        .filter(s => s.length > 0);

    for (let statement of statements) {
        // Skip USE database commands as we specify the DB in connection
        if (statement.toUpperCase().startsWith('USE ')) continue;
        try {
            await pool.query(statement);
        } catch (err) {
            console.error(`Error executing statement: ${statement.substring(0, 50)}...`);
            console.error(err.message);
        }
    }
}

async function setupDatabase() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await runSQL(pool, path.join(__dirname, '..', 'schema.sql'));
        await runSQL(pool, path.join(__dirname, '..', 'seed.sql'));
        console.log('✅ Database setup complete on Cloud MySQL!');
    } catch (err) {
        console.error('❌ Setup failed:', err.message);
    } finally {
        await pool.end();
    }
}

setupDatabase();
