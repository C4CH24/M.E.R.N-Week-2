const express = require('express');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import middleware and errors
const logger = require('./middleware/logger');
const authenticate = require('./middleware/auth');
const validateProduct = require('./middleware/validation');
const { NotFoundError, ValidationError, AuthenticationError } = require('./errors/customErrors');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage (replace with database in production)
let products = [
  {
    id: '1',
    name: 'Laptop',
    description: 'High-performance laptop',
    price: 999.99,
    category: 'Electronics',
    inStock: true
  },
  {
    id: '2',
    name: 'Coffee Mug',
    description: 'Ceramic coffee mug',
    price: 12.99,
    category: 'Home',
    inStock: true
  }
];

// Middleware
app.use(express.json());
app.use(logger);

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Products API is running!',
    version: '1.0.0',
    endpoints: {
      getAllProducts: 'GET /api/products',
      getProduct: 'GET /api/products/:id',
      createProduct: 'POST /api/products',
      updateProduct: 'PUT /api/products/:id',
      deleteProduct: 'DELETE /api/products/:id',
      searchProducts: 'GET /api/products/search?q=query',
      getStats: 'GET /api/products/stats'
    }
  });
});

// GET /api/products - List all products
app.get('/api/products', (req, res) => {
  let filteredProducts = [...products];
  
  // Filter by category
  if (req.query.category) {
    filteredProducts = filteredProducts.filter(
      p => p.category.toLowerCase() === req.query.category.toLowerCase()
    );
  }
  
  // Filter by inStock
  if (req.query.inStock) {
    const inStock = req.query.inStock === 'true';
    filteredProducts = filteredProducts.filter(p => p.inStock === inStock);
  }
  
  res.json({
    success: true,
    data: filteredProducts,
    count: filteredProducts.length
  });
});

// GET /api/products/:id - Get specific product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  
  if (!product) {
    throw new NotFoundError('Product');
  }
  
  res.json({
    success: true,
    data: product
  });
});

// POST /api/products - Create new product
app.post('/api/products', authenticate, validateProduct, (req, res) => {
  const newProduct = {
    id: uuidv4(),
    ...req.body
  };
  
  products.push(newProduct);
  
  res.status(201).json({
    success: true,
    data: newProduct,
    message: 'Product created successfully'
  });
});

// PUT /api/products/:id - Update product
app.put('/api/products/:id', authenticate, (req, res) => {
  const productIndex = products.findIndex(p => p.id === req.params.id);
  
  if (productIndex === -1) {
    throw new NotFoundError('Product');
  }
  
  products[productIndex] = { 
    ...products[productIndex], 
    ...req.body,
    id: products[productIndex].id
  };
  
  res.json({
    success: true,
    data: products[productIndex],
    message: 'Product updated successfully'
  });
});

// DELETE /api/products/:id - Delete product
app.delete('/api/products/:id', authenticate, (req, res) => {
  const productIndex = products.findIndex(p => p.id === req.params.id);
  
  if (productIndex === -1) {
    throw new NotFoundError('Product');
  }
  
  const deletedProduct = products.splice(productIndex, 1)[0];
  
  res.json({
    success: true,
    data: deletedProduct,
    message: 'Product deleted successfully'
  });
});

// GET /api/products/search - Search products (ADD THIS ROUTE)
app.get('/api/products/search', (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    throw new ValidationError('Search query is required');
  }
  
  const searchResults = products.filter(product =>
    product.name.toLowerCase().includes(q.toLowerCase()) ||
    product.description.toLowerCase().includes(q.toLowerCase())
  );
  
  res.json({
    success: true,
    query: q,
    results: searchResults,
    count: searchResults.length
  });
});

// GET /api/products/stats - Product statistics (ADD THIS ROUTE)
app.get('/api/products/stats', (req, res) => {
  const totalProducts = products.length;
  const inStockCount = products.filter(p => p.inStock).length;
  const outOfStockCount = totalProducts - inStockCount;
  
  const categories = {};
  let totalValue = 0;
  
  products.forEach(product => {
    categories[product.category] = (categories[product.category] || 0) + 1;
    totalValue += product.price;
  });
  
  const averagePrice = totalProducts > 0 ? totalValue / totalProducts : 0;
  
  const stats = {
    success: true,
    data: {
      totalProducts,
      inStockCount,
      outOfStockCount,
      categories,
      totalValue: parseFloat(totalValue.toFixed(2)),
      averagePrice: parseFloat(averagePrice.toFixed(2)),
      inventoryValue: parseFloat(totalValue.toFixed(2))
    }
  };
  
  res.json(stats);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);

  let error = { 
    success: false,
    error: err.message || 'Something went wrong!',
    statusCode: err.statusCode || 500
  };

  if (err instanceof NotFoundError) {
    error.statusCode = 404;
  } else if (err instanceof ValidationError) {
    error.statusCode = 400;
  } else if (err instanceof AuthenticationError) {
    error.statusCode = 401;
  }

  res.status(error.statusCode).json(error);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: `Route ${req.originalUrl} not found` 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 API: http://localhost:${PORT}`);
});