import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.resolve(process.cwd(), 'data', 'fit360.sqlite');

let db: Database.Database;

function connect() {
    if (db) {
        return db;
    }

    try {
        const dir = path.dirname(dbPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        db = new Database(dbPath); // removed verbose console.log
        console.log('Connection to SQLite has been established.');
        return db;
    } catch (error) {
        console.error('Error connecting to SQLite:', error);
        throw new Error('Failed to connect to the database.');
    }
}

export function getDb() {
    if (!db) {
        return connect();
    }
    return db;
}

export function query(sql: string, params: any[] = []) {
    try {
        return getDb().prepare(sql).all(params);
    } catch (error) {
        console.error(`Failed to execute query: ${sql}`, error);
        return [];
    }
}

export function run(sql: string, params: any[] = []) {
    try {
        return getDb().prepare(sql).run(params);
    } catch (error) {
        console.error(`Failed to execute query: ${sql}`, error);
        return { changes: 0, lastInsertRowid: 0 };
    }
}
