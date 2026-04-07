const dbConnection = require('../db/connection');

class InventoryController {
    // Create new inventory item
    async createInventory(req, res) {
        try {
            const { supplier_id, product_name, quantity, price } = req.body;

            // Validation
            if (!supplier_id || !product_name || quantity === undefined || price === undefined) {
                return res.status(400).json({
                    success: false,
                    message: 'All fields are required: supplier_id, product_name, quantity, price'
                });
            }

            // Validate quantity and price
            if (quantity < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity must be 0 or more'
                });
            }

            if (price <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Price must be greater than 0'
                });
            }

            // Check if supplier exists
            const supplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [supplier_id]);

            if (!supplier) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid supplier_id - Supplier does not exist'
                });
            }

            // Insert inventory item
            dbConnection.run(
                'INSERT INTO inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)',
                [supplier_id, product_name, quantity, price]
            );

            // Get the last inserted row
            const result = dbConnection.get('SELECT last_insert_rowid() as id');
            const inventoryItem = dbConnection.get(
                'SELECT * FROM inventory WHERE id = ?',
                [result.id]
            );

            // Include supplier info
            inventoryItem.supplier = supplier;

            res.status(201).json({
                success: true,
                message: 'Inventory item created successfully',
                data: inventoryItem
            });
        } catch (error) {
            console.error('Error creating inventory item:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to create inventory item',
                error: error.message
            });
        }
    }

    // Get all inventory with optional filters
    getInventory(req, res) {
        try {
            const { supplier_id, product_name, min_quantity, max_quantity, min_price, max_price } = req.query;

            // Build query dynamically based on filters
            let query = `
                SELECT 
                    i.*,
                    s.name as supplier_name,
                    s.city as supplier_city
                FROM inventory i
                JOIN suppliers s ON i.supplier_id = s.id
                WHERE 1=1
            `;

            const params = [];

            if (supplier_id) {
                query += ' AND i.supplier_id = ?';
                params.push(supplier_id);
            }

            if (product_name) {
                query += ' AND LOWER(i.product_name) LIKE LOWER(?)';
                params.push(`%${product_name}%`);
            }

            if (min_quantity !== undefined) {
                query += ' AND i.quantity >= ?';
                params.push(min_quantity);
            }

            if (max_quantity !== undefined) {
                query += ' AND i.quantity <= ?';
                params.push(max_quantity);
            }

            if (min_price !== undefined) {
                query += ' AND i.price >= ?';
                params.push(min_price);
            }

            if (max_price !== undefined) {
                query += ' AND i.price <= ?';
                params.push(max_price);
            }

            query += ' ORDER BY i.product_name';

            const inventoryItems = dbConnection.all(query, params);

            res.json({
                success: true,
                data: inventoryItems,
                count: inventoryItems.length
            });
        } catch (error) {
            console.error('Error fetching inventory:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch inventory',
                error: error.message
            });
        }
    }

    // Get inventory grouped by supplier with total value
    getInventoryGroupedBySupplier(req, res) {
        try {
            const summary = dbConnection.all('SELECT * FROM supplier_inventory_summary');

            res.json({
                success: true,
                data: summary,
                count: summary.length
            });
        } catch (error) {
            console.error('Error fetching grouped inventory:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch grouped inventory',
                error: error.message
            });
        }
    }

    // Get inventory item by ID
    getInventoryById(req, res) {
        try {
            const { id } = req.params;

            const item = dbConnection.get(`
                SELECT 
                    i.*,
                    s.name as supplier_name,
                    s.city as supplier_city
                FROM inventory i
                JOIN suppliers s ON i.supplier_id = s.id
                WHERE i.id = ?
            `, [parseInt(id)]);

            if (!item) {
                return res.status(404).json({
                    success: false,
                    message: 'Inventory item not found'
                });
            }

            res.json({
                success: true,
                data: item
            });
        } catch (error) {
            console.error('Error fetching inventory item:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch inventory item',
                error: error.message
            });
        }
    }

    // Update inventory item
    async updateInventory(req, res) {
        try {
            const { id } = req.params;
            const { supplier_id, product_name, quantity, price } = req.body;

            // Check if item exists
            const existingItem = dbConnection.get('SELECT * FROM inventory WHERE id = ?', [parseInt(id)]);

            if (!existingItem) {
                return res.status(404).json({
                    success: false,
                    message: 'Inventory item not found'
                });
            }

            // Validate supplier if provided
            if (supplier_id) {
                const supplier = dbConnection.get('SELECT * FROM suppliers WHERE id = ?', [supplier_id]);

                if (!supplier) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid supplier_id - Supplier does not exist'
                    });
                }
            }

            // Validate quantity and price if provided
            if (quantity !== undefined && quantity < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Quantity must be 0 or more'
                });
            }

            if (price !== undefined && price <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Price must be greater than 0'
                });
            }

            // Build update query dynamically
            const updates = [];
            const updateParams = [];

            if (supplier_id !== undefined) {
                updates.push('supplier_id = ?');
                updateParams.push(supplier_id);
            }
            if (product_name !== undefined) {
                updates.push('product_name = ?');
                updateParams.push(product_name);
            }
            if (quantity !== undefined) {
                updates.push('quantity = ?');
                updateParams.push(quantity);
            }
            if (price !== undefined) {
                updates.push('price = ?');
                updateParams.push(price);
            }

            if (updates.length > 0) {
                updates.push('updated_at = CURRENT_TIMESTAMP');
                updateParams.push(parseInt(id));

                dbConnection.run(
                    `UPDATE inventory SET ${updates.join(', ')} WHERE id = ?`,
                    updateParams
                );
            }

            // Fetch updated item
            const updatedItem = dbConnection.get(`
                SELECT 
                    i.*,
                    s.name as supplier_name,
                    s.city as supplier_city
                FROM inventory i
                JOIN suppliers s ON i.supplier_id = s.id
                WHERE i.id = ?
            `, [parseInt(id)]);

            res.json({
                success: true,
                message: 'Inventory item updated successfully',
                data: updatedItem
            });
        } catch (error) {
            console.error('Error updating inventory item:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to update inventory item',
                error: error.message
            });
        }
    }

    // Delete inventory item
    deleteInventory(req, res) {
        try {
            const { id } = req.params;

            // Check if item exists
            const item = dbConnection.get('SELECT * FROM inventory WHERE id = ?', [parseInt(id)]);

            if (!item) {
                return res.status(404).json({
                    success: false,
                    message: 'Inventory item not found'
                });
            }

            // Delete item
            dbConnection.run('DELETE FROM inventory WHERE id = ?', [parseInt(id)]);

            res.json({
                success: true,
                message: 'Inventory item deleted successfully',
                data: item
            });
        } catch (error) {
            console.error('Error deleting inventory item:', error.message);
            res.status(500).json({
                success: false,
                message: 'Failed to delete inventory item',
                error: error.message
            });
        }
    }
}

module.exports = new InventoryController();