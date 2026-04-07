import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Search,
    Package,
    Database,
    Filter,
    DollarSign,
    Tag,
    Building2,
    AlertCircle,
    CheckCircle,
    Loader,
    BarChart3,
    TrendingUp,
    Users,
    Archive
} from 'lucide-react';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
    const [activeTab, setActiveTab] = useState('search');
    const [searchResults, setSearchResults] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        q: '',
        category: '',
        minPrice: '',
        maxPrice: ''
    });

    // Database state
    const [suppliers, setSuppliers] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [groupedInventory, setGroupedInventory] = useState([]);
    const [dbLoading, setDbLoading] = useState(false);

    // Fetch categories on mount
    useEffect(() => {
        fetchCategories();
        if (activeTab === 'database') {
            fetchDatabaseData();
        }
    }, [activeTab]);

    const fetchCategories = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/categories`);
            if (response.data.success) {
                setCategories(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
        }
    };

    const fetchDatabaseData = async () => {
        setDbLoading(true);
        try {
            const [suppliersRes, inventoryRes, groupedRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/suppliers`),
                axios.get(`${API_BASE_URL}/inventory`),
                axios.get(`${API_BASE_URL}/inventory/grouped`)
            ]);

            if (suppliersRes.data.success) {
                setSuppliers(suppliersRes.data.data);
            }
            if (inventoryRes.data.success) {
                setInventory(inventoryRes.data.data);
            }
            if (groupedRes.data.success) {
                setGroupedInventory(groupedRes.data.data);
            }
        } catch (err) {
            console.error('Error fetching database data:', err);
            setError('Failed to load database data');
        } finally {
            setDbLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            if (filters.q) params.append('q', filters.q);
            if (filters.category) params.append('category', filters.category);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

            const response = await axios.get(`${API_BASE_URL}/search?${params.toString()}`);

            if (response.data.success) {
                setSearchResults(response.data.data);
            }
        } catch (err) {
            if (err.response?.status === 400) {
                setError(err.response.data.message);
            } else {
                setError('An error occurred while searching. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            q: '',
            category: '',
            minPrice: '',
            maxPrice: ''
        });
        setSearchResults([]);
        setError(null);
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(value);
    };

    const totalInventoryValue = groupedInventory.reduce((sum, item) => sum + (item.total_inventory_value || 0), 0);
    const totalItems = inventory.reduce((sum, item) => sum + (item.quantity || 0), 0);

    return (
        <div className="app">
            {/* Header */}
            <header className="app-header">
                <div className="container header-content">
                    <div className="logo">
                        <Package className="logo-icon" />
                        <div>
                            <h1>Zeerostock</h1>
                            <span>Inventory Management System</span>
                        </div>
                    </div>
                    <nav className="nav-tabs">
                        <button
                            className={`nav-tab ${activeTab === 'search' ? 'active' : ''}`}
                            onClick={() => setActiveTab('search')}
                        >
                            <Search size={16} style={{ marginRight: '0.5rem' }} />
                            Inventory Search
                        </button>
                        <button
                            className={`nav-tab ${activeTab === 'database' ? 'active' : ''}`}
                            onClick={() => setActiveTab('database')}
                        >
                            <Database size={16} style={{ marginRight: '0.5rem' }} />
                            Database Management
                        </button>
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="main-content">
                <div className="container">
                    {/* Search Tab */}
                    {activeTab === 'search' && (
                        <div className="search-page">
                            {/* Search Filters */}
                            <section className="search-section">
                                <div className="card">
                                    <div className="card-header">
                                        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Filter size={20} />
                                            Search Inventory
                                        </h2>
                                    </div>
                                    <div className="card-body">
                                        <form onSubmit={handleSearch}>
                                            <div className="search-filters">
                                                <div className="form-group">
                                                    <label className="form-label" htmlFor="q">
                                                        Product Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="q"
                                                        name="q"
                                                        className="form-input"
                                                        placeholder="Search products..."
                                                        value={filters.q}
                                                        onChange={handleInputChange}
                                                    />
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label" htmlFor="category">
                                                        Category
                                                    </label>
                                                    <select
                                                        id="category"
                                                        name="category"
                                                        className="form-select"
                                                        value={filters.category}
                                                        onChange={handleInputChange}
                                                    >
                                                        <option value="">All Categories</option>
                                                        {categories.map(cat => (
                                                            <option key={cat} value={cat}>{cat}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label" htmlFor="minPrice">
                                                        Min Price
                                                    </label>
                                                    <input
                                                        type="number"
                                                        id="minPrice"
                                                        name="minPrice"
                                                        className="form-input"
                                                        placeholder="$0"
                                                        min="0"
                                                        step="0.01"
                                                        value={filters.minPrice}
                                                        onChange={handleInputChange}
                                                    />
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label" htmlFor="maxPrice">
                                                        Max Price
                                                    </label>
                                                    <input
                                                        type="number"
                                                        id="maxPrice"
                                                        name="maxPrice"
                                                        className="form-input"
                                                        placeholder="$1000"
                                                        min="0"
                                                        step="0.01"
                                                        value={filters.maxPrice}
                                                        onChange={handleInputChange}
                                                    />
                                                </div>

                                                <div className="form-group" style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button type="submit" className="btn btn-primary" disabled={loading}>
                                                        {loading ? <Loader className="spinner" size={18} /> : <Search size={18} />}
                                                        Search
                                                    </button>
                                                    <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                                                        Clear
                                                    </button>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </section>

                            {/* Results */}
                            {error && (
                                <div className="alert alert-error">
                                    <AlertCircle size={18} style={{ marginRight: '0.5rem' }} />
                                    {error}
                                </div>
                            )}

                            <section className="results-section">
                                {loading ? (
                                    <div className="loading-overlay">
                                        <div className="loading-state">
                                            <Loader className="spinner" size={40} />
                                            <p>Searching inventory...</p>
                                        </div>
                                    </div>
                                ) : searchResults.length === 0 && filters.q === '' && !filters.category && !filters.minPrice && !filters.maxPrice ? (
                                    <div className="no-results">
                                        <Package size={48} className="no-results-icon" />
                                        <h3>Start Your Search</h3>
                                        <p>Use the filters above to search for products in our inventory.</p>
                                    </div>
                                ) : searchResults.length === 0 && (filters.q || filters.category || filters.minPrice || filters.maxPrice) ? (
                                    <div className="no-results">
                                        <AlertCircle size={48} className="no-results-icon" />
                                        <h3>No Results Found</h3>
                                        <p>Try adjusting your search filters to find what you're looking for.</p>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="results-header">
                                            <h2 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Search Results</h2>
                                            <span className="results-count">
                                                <strong>{searchResults.length}</strong> product{searchResults.length !== 1 ? 's' : ''} found
                                            </span>
                                        </div>
                                        <div className="products-grid">
                                            {searchResults.map(product => (
                                                <div key={product.id} className="product-card">
                                                    <div className="product-card-header">
                                                        <h3 className="product-name">{product.productName}</h3>
                                                        <span className="product-price">{formatCurrency(product.price)}</span>
                                                    </div>
                                                    <div className="product-meta">
                                                        <div className="product-meta-item">
                                                            <Tag size={14} />
                                                            <span>{product.category}</span>
                                                        </div>
                                                        <div className="product-meta-item">
                                                            <Building2 size={14} />
                                                            <span>{product.supplier}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {/* Database Tab */}
                    {activeTab === 'database' && (
                        <div className="database-page">
                            {/* Stats */}
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <div className="stat-label">Total Suppliers</div>
                                    <div className="stat-value">{suppliers.length}</div>
                                    <div className="stat-change positive">
                                        <Users size={14} style={{ marginRight: '0.25rem' }} />
                                        Active suppliers
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-label">Total Inventory Items</div>
                                    <div className="stat-value">{inventory.length}</div>
                                    <div className="stat-change">
                                        <Archive size={14} style={{ marginRight: '0.25rem' }} />
                                        Products tracked
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-label">Total Stock Quantity</div>
                                    <div className="stat-value">{totalItems.toLocaleString()}</div>
                                    <div className="stat-change">
                                        <Package size={14} style={{ marginRight: '0.25rem' }} />
                                        Units in inventory
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-label">Total Inventory Value</div>
                                    <div className="stat-value">{formatCurrency(totalInventoryValue)}</div>
                                    <div className="stat-change positive">
                                        <TrendingUp size={14} style={{ marginRight: '0.25rem' }} />
                                        Portfolio value
                                    </div>
                                </div>
                            </div>

                            {/* Database Cards */}
                            <div className="db-section">
                                {/* Suppliers List */}
                                <div className="db-card">
                                    <div className="db-card-header">
                                        <h3>
                                            <Building2 size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                                            Suppliers
                                        </h3>
                                        <span className="badge badge-primary">{suppliers.length} total</span>
                                    </div>
                                    <div className="db-card-body">
                                        {dbLoading ? (
                                            <div className="loading-overlay" style={{ padding: '2rem' }}>
                                                <Loader className="spinner" />
                                            </div>
                                        ) : (
                                            <div className="table-container">
                                                <table className="table">
                                                    <thead>
                                                        <tr>
                                                            <th>ID</th>
                                                            <th>Name</th>
                                                            <th>City</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {suppliers.map(supplier => (
                                                            <tr key={supplier.id}>
                                                                <td>#{supplier.id}</td>
                                                                <td style={{ fontWeight: '500' }}>{supplier.name}</td>
                                                                <td>{supplier.city}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Inventory Grouped by Supplier */}
                                <div className="db-card">
                                    <div className="db-card-header">
                                        <h3>
                                            <BarChart3 size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                                            Inventory by Supplier
                                        </h3>
                                        <span className="badge badge-success">Sorted by Value</span>
                                    </div>
                                    <div className="db-card-body">
                                        {dbLoading ? (
                                            <div className="loading-overlay" style={{ padding: '2rem' }}>
                                                <Loader className="spinner" />
                                            </div>
                                        ) : (
                                            <div className="table-container">
                                                <table className="table">
                                                    <thead>
                                                        <tr>
                                                            <th>Supplier</th>
                                                            <th>Items</th>
                                                            <th>Total Qty</th>
                                                            <th>Total Value</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {groupedInventory.map(item => (
                                                            <tr key={item.id}>
                                                                <td style={{ fontWeight: '500' }}>{item.name}</td>
                                                                <td>{item.total_items}</td>
                                                                <td>{item.total_quantity}</td>
                                                                <td style={{ fontWeight: '600', color: 'var(--primary-blue)' }}>
                                                                    {formatCurrency(item.total_inventory_value)}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Full Inventory List */}
                            <div className="db-card" style={{ marginTop: '2rem' }}>
                                <div className="db-card-header">
                                    <h3>
                                        <Archive size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                                        Complete Inventory
                                    </h3>
                                    <span className="badge badge-primary">{inventory.length} items</span>
                                </div>
                                <div className="db-card-body">
                                    {dbLoading ? (
                                        <div className="loading-overlay" style={{ padding: '2rem' }}>
                                            <Loader className="spinner" />
                                        </div>
                                    ) : (
                                        <div className="table-container">
                                            <table className="table">
                                                <thead>
                                                    <tr>
                                                        <th>ID</th>
                                                        <th>Product Name</th>
                                                        <th>Supplier</th>
                                                        <th>Quantity</th>
                                                        <th>Price</th>
                                                        <th>Value</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {inventory.map(item => (
                                                        <tr key={item.id}>
                                                            <td>#{item.id}</td>
                                                            <td style={{ fontWeight: '500' }}>{item.product_name}</td>
                                                            <td>{item.supplier_name}</td>
                                                            <td>{item.quantity}</td>
                                                            <td>{formatCurrency(item.price)}</td>
                                                            <td style={{ fontWeight: '600', color: 'var(--primary-blue)' }}>
                                                                {formatCurrency(item.quantity * item.price)}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer style={{
                background: 'var(--gray-800)',
                color: 'var(--gray-400)',
                padding: '2rem 0',
                textAlign: 'center',
                marginTop: '4rem'
            }}>
                <div className="container">
                    <p style={{ fontSize: '0.875rem' }}>
                        © 2024 Zeerostock. Professional Inventory Management System.
                    </p>
                    <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.7 }}>
                        Built with React, Express, and SQLite
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default App;