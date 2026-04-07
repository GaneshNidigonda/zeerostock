const dbConnection = require('../db/connection');

class SupplierController {
    // Create a new supplier
    async createSupplier(req, res) {
        try {
            const { name, city } = req.body;

            // Validation
            if (!name || !city) {
                return res.status(400).json({
                    success: false,
                    message: 'Name and city are required'
                });
            }

            const db = dbConnection.getConnection();
            db.run('INSERT INTO suppliers (name, city) VALUES (?, ?)', [name, city]);

            // Get the last inserted row
            const result = dbConnection.get('SELECT last_insert_rowid() as id');
            const supplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [result.id]);

            res.status(201).json({
                success: true,
                message: 'Supplier created successfully',
                data: supplier
            });
        } catch (error) {
            console.error('Error creating supplier:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to create supplier',
                error: error.message
            });
        }
    }

    // Get all suppliers
    getAllSuppliers(req, res) {
        try {
            const suppliers = dbConnection.all('SELECT * FROM suppliers ORDER BY name');

            res.json({
                success: true,
                data: suppliers,
                count: suppliers.length
            });
        } catch (error) {
            console.error('Error fetching suppliers:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch suppliers',
                error: error.message
            });
        }
    }

    // Get supplier by ID
    getSupplierById(req, res) {
        try {
            const { id } = req.params;
            const supplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [parseInt(id)]);

            if (!supplier) {
                return res.status(404).json({
                    success: false,
                    message: 'Supplier not found'
                });
            }

            res.json({
                success: true,
                data: supplier
            });
        } catch (error) {
            console.error('Error fetching supplier:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch supplier',
                error: error.message
            });
        }
    }

    // Update supplier
    async updateSupplier(req, res) {
        try {
            const { id } = req.params;
            const { name, city } = req.body;

            // Check if supplier exists
            const existingSupplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [parseInt(id)]);

            if (!existingSupplier) {
                return res.status(404).json({
                    success: false,
                    message: 'Supplier not found'
                });
            }

            // Update supplier
            if (name && city) {
                dbConnection.run(
                    'UPDATE suppliers SET name = ?, city = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                    [name, city, parseInt(id)]
                );
            } else if (name) {
                dbConnection.run(
                    'UPDATE suppliers SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                    [name, parseInt(id)]
                );
            } else if (city) {
                dbConnection.run(
                    'UPDATE suppliers SET city = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                    [city, parseInt(id)]
                );
            }

            // Fetch updated supplier
            const supplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [parseInt(id)]);

            res.json({
                success: true,
                message: 'Supplier updated successfully',
                data: supplier
            });
        } catch (error) {
            console.error('Error updating supplier:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to update supplier',
                error: error.message
            });
        }
    }

    // Delete supplier
    deleteSupplier(req, res) {
        try {
            const { id } = req.params;

            // Check if supplier exists
            const supplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [parseInt(id)]);

            if (!supplier) {
                return res.status(404).json({
                    success: false,
                    message: 'Supplier not found'
                });
            }

            // Delete supplier (cascade will delete associated inventory)
            dbConnection.run('DELETE FROM suppliers WHERE id = ?', [parseInt(id)]);

            res.json({
                success: true,
                message: 'Supplier deleted successfully',
                data: supplier
            });
        } catch (error) {
            console.error('Error deleting supplier:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to delete supplier',
                error: error.message
            });
        }
    }
}

module.exports = new SupplierController();