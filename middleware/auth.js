const { AuthenticationError } = require('../errors/customErrors');

const authenticate = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const validApiKey = process.env.API_KEY || 'test-api-key-123';
  
  if (!apiKey || apiKey !== validApiKey) {
    throw new AuthenticationError();
  }
  
  next();
};

module.exports = authenticate;