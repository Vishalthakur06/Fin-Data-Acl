const Joi = require('joi')

const register = Joi.object({
  name:     Joi.string().trim().min(2).max(50).required()
              .messages({ 'string.min': 'Name must be at least 2 characters' }),
  email:    Joi.string().email().lowercase().required()
              .messages({ 'string.email': 'Please provide a valid email' }),
  password: Joi.string().min(6).max(100).required()
              .messages({ 'string.min': 'Password must be at least 6 characters' }),
  role:     Joi.string().valid('viewer', 'analyst', 'admin'),
})

const login = Joi.object({
  email:    Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
})

module.exports = { register, login }
