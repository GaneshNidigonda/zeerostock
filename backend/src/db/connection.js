const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

class DatabaseConnection {
    constructor() {
        this.db = null;
        this.dbPath = path.join(__dirname, '../../data/zeerostock.db');
        this.initialized = false;
    }

    async initialize() {
        if (this.initialized) return true;

        try {
            const SQL = await initSqlJs();

            // Check if database file exists
            if (fs.existsSync(this.dbPath)) {
                const fileBuffer = fs.readFileSync(this.dbPath);
                this.db = new SQL.Database(fileBuffer);
            } else {
                // Create new database
                this.db = new SQL.Database();
            }

            // Read and execute schema
            const schemaPath = path.join(__dirname, 'schema.sql');
            const schema = fs.readFileSync(schemaPath, 'utf8');
            this.db.run(schema);

            console.log('✅ Database initialized successfully');
            this.initialized = true;
            return true;
        } catch (error) {
            console.error('❌ Database initialization failed:', error.message);
            return false;
        }
    }

    getConnection() {
        if (!this.db) {
            console.warn('Database not initialized, initializing now...');
            this.initialize();
        }
        return this.db;
    }

    save() {
        if (this.db) {
            const data = this.db.export();
            const buffer = Buffer.from(data);

            // Ensure directory exists
            const dataDir = path.dirname(this.dbPath);
            if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir, { recursive: true });
            }

            fs.writeFileSync(this.dbPath, buffer);
        }
    }

    close() {
        if (this.db) {
            this.save();
            this.db.close();
            this.db = null;
            this.initialized = false;
            console.log('Database connection closed');
        }
    }

    // Helper method to run query and get all results
    all(sql, params = []) {
        const stmt = this.db.prepare(sql);
        if (params.length > 0) {
            stmt.bind(params);
        }

        const results = [];
        while (stmt.step()) {
            results.push(stmt.getAsObject());
        }
        stmt.free();
        return results;
    }

    // Helper method to run query and get single result
    get(sql, params = []) {
        const results = this.all(sql, params);
        return results.length > 0 ? results[0] : null;
    }

    // Helper method to run query without returning results
    run(sql, params = []) {
        this.db.run(sql, params);
        this.save();
    }

    // Seed initial data
    async seedData() {
        try {
            // Check if data already exists
            const existingSuppliers = this.all('SELECT COUNT(*) as count FROM suppliers');
            if (existingSuppliers[0].count > 0) {
                console.log('✅ Database already seeded');
                return true;
            }

            // Insert sample suppliers
            const suppliers = [
                ['Premium Office Solutions', 'New York'],
                ['TechWorld Distributors', 'San Francisco'],
                ['Modern Workspace Co.', 'Chicago'],
                ['Office Essentials Ltd.', 'Boston']
            ];

            suppliers.forEach(([name, city]) => {
                this.run('INSERT INTO suppliers (name, city) VALUES (?, ?)', [name, city]);
            });

            // Insert sample inventory
            const inventoryItems = [
                ['Executive Office Chair', 25, 299.99, 1],
                ['Wireless Bluetooth Headphones', 50, 149.99, 2],
                ['Ergonomic Standing Desk', 15, 599.99, 3],
                ['LED Monitor 27-inch', 30, 349.99, 2],
                ['Premium Notebook Set', 200, 24.99, 4],
                ['Mechanical Keyboard', 40, 129.99, 2],
                ['Filing Cabinet 4-Drawer', 20, 189.99, 1],
                ['Gel Pen Pack (12pcs)', 500, 12.99, 4],
                ['Conference Room Table', 8, 899.99, 3],
                ['Wireless Mouse', 75, 49.99, 2],
                ['Printer Paper A4 (500 sheets)', 1000, 8.99, 4],
                ['Adjustable Monitor Arm', 35, 79.99, 3],
                ['USB-C Hub 7-in-1', 60, 69.99, 2],
                ['Whiteboard 4x3 ft', 15, 149.99, 4],
                ['Executive Leather Chair', 10, 799.99, 1]
            ];

            inventoryItems.forEach(([product_name, quantity, price, supplier_id]) => {
                this.run(
                    'INSERT INTO inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)',
                    [supplier_id, product_name, quantity, price]
                );
            });

            console.log('✅ Database seeded with sample data');
            return true;
        } catch (error) {
            console.error('❌ Database seeding failed:', error.message);
            return false;
        }
    }
}

// Export singleton instance
const dbConnection = new DatabaseConnection();
module.exports = dbConnection;