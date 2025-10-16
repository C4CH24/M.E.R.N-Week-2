const { ValidationError } = require('../errors/customErrors');

const validateProduct = (req, res, next) => {
  const { name, description, price, category, inStock } = req.body;
  
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    throw new ValidationError('Valid name is required and cannot be empty');
  }
  
  if (!description || typeof description !== 'string' || description.trim().length === 0) {
    throw new ValidationError('Valid description is required and cannot be empty');
  }
  
  if (!price || typeof price !== 'number' || price <= 0) {
    throw new ValidationError('Valid price is required and must be a positive number');
  }
  
  if (!category || typeof category !== 'string' || category.trim().length === 0) {
    throw new ValidationError('Valid category is required and cannot be empty');
  }
  
  if (typeof inStock !== 'boolean') {
    throw new ValidationError('inStock must be a boolean');
  }
  
  next();
};

module.exports = validateProduct;