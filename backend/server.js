const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Import database connection
const dbConnection = require('./src/db/connection');

// Import routes
const supplierRoutes = require('./src/routes/supplierRoutes');
const inventoryRoutes = require('./src/routes/inventoryRoutes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://your-frontend.vercel.app']
        : ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API Routes

// Part A: Inventory Search API (using static JSON data)
app.get('/api/search', (req, res) => {
    try {
        const { q, category, minPrice, maxPrice } = req.query;

        // Validate price range
        if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid price range: minPrice cannot be greater than maxPrice'
            });
        }

        // Load inventory data
        const inventoryPath = path.join(__dirname, 'data', 'inventory.json');
        const inventoryData = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));

        // Apply filters
        let filteredResults = inventoryData;

        // Filter by product name (case-insensitive partial match)
        if (q && q.trim() !== '') {
            const searchQuery = q.toLowerCase().trim();
            filteredResults = filteredResults.filter(item =>
                item.productName.toLowerCase().includes(searchQuery)
            );
        }

        // Filter by category
        if (category && category.trim() !== '') {
            const categoryQuery = category.toLowerCase().trim();
            filteredResults = filteredResults.filter(item =>
                item.category.toLowerCase() === categoryQuery
            );
        }

        // Filter by minimum price
        if (minPrice !== undefined && minPrice !== '') {
            const minPriceNum = Number(minPrice);
            filteredResults = filteredResults.filter(item => item.price >= minPriceNum);
        }

        // Filter by maximum price
        if (maxPrice !== undefined && maxPrice !== '') {
            const maxPriceNum = Number(maxPrice);
            filteredResults = filteredResults.filter(item => item.price <= maxPriceNum);
        }

        // Return results
        res.json({
            success: true,
            data: filteredResults,
            count: filteredResults.length,
            filters: {
                q,
                category,
                minPrice,
                maxPrice
            }
        });
    } catch (error) {
        console.error('Search API error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Internal server error during search',
            error: error.message
        });
    }
});

// Get available categories (helper endpoint for frontend)
app.get('/api/categories', (req, res) => {
    try {
        const inventoryPath = path.join(__dirname, 'data', 'inventory.json');
        const inventoryData = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));

        const categories = [...new Set(inventoryData.map(item => item.category))];

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Categories API error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        });
    }
});

// Part B: Database-driven APIs
app.use('/api/suppliers', supplierRoutes);
app.use('/api/inventory', inventoryRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Zeerostock API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// API documentation endpoint
app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Zeerostock API',
        version: '1.0.0',
        endpoints: {
            // Part A - Search
            'GET /api/search': 'Search inventory with filters (q, category, minPrice, maxPrice)',
            'GET /api/categories': 'Get list of available categories',

            // Part B - Database
            'POST /api/suppliers': 'Create a new supplier',
            'GET /api/suppliers': 'Get all suppliers',
            'GET /api/suppliers/:id': 'Get supplier by ID',
            'PUT /api/suppliers/:id': 'Update supplier',
            'DELETE /api/suppliers/:id': 'Delete supplier',

            'POST /api/inventory': 'Create inventory item',
            'GET /api/inventory': 'Get inventory with filters',
            'GET /api/inventory/grouped': 'Get inventory grouped by supplier',
            'GET /api/inventory/:id': 'Get inventory item by ID',
            'PUT /api/inventory/:id': 'Update inventory item',
            'DELETE /api/inventory/:id': 'Delete inventory item'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
        path: req.path
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// Start server with async initialization
async function startServer() {
    try {
        // Initialize database
        await dbConnection.initialize();
        await dbConnection.seedData();

        app.listen(PORT, () => {
            console.log('╔══════════════════════════════════════════════════════════╗');
            console.log('║                                                          ║');
            console.log('║   🏢  Zeerostock API Server                              ║');
            console.log('║   👋  Server running on port', PORT);
            console.log('║   📖  API Documentation: http://localhost:' + PORT + '/api');
            console.log('║   🔍  Search API: http://localhost:' + PORT + '/api/search');
            console.log('║   📊  Database APIs: http://localhost:' + PORT + '/api/inventory');
            console.log('║                                                          ║');
            console.log('╚══════════════════════════════════════════════════════════╝');
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    dbConnection.close();
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing HTTP server');
    dbConnection.close();
    process.exit(0);
});

startServer();

module.exports = app;