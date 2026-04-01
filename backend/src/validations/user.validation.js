const Joi = require('joi')

const create = Joi.object({
  name:     Joi.string().trim().min(2).max(50).required(),
  email:    Joi.string().email().lowercase().required(),
  password: Joi.string().min(6).max(100).required(),
  role:     Joi.string().valid('viewer', 'analyst', 'admin').default('viewer'),
  status:   Joi.string().valid('active', 'inactive').default('active'),
})

const update = Joi.object({
  name:   Joi.string().trim().min(2).max(50),
  role:   Joi.string().valid('viewer', 'analyst', 'admin'),
  status: Joi.string().valid('active', 'inactive'),
}).min(1).messages({ 'object.min': 'At least one field is required to update' })

module.exports = { create, update }
