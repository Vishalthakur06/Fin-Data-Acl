const Joi = require('joi')

const create = Joi.object({
  amount:   Joi.number().positive().precision(2).max(999999999).required()
              .messages({
                'number.positive': 'Amount must be a positive number',
                'number.max':      'Amount is too large',
              }),
  type:     Joi.string().valid('income', 'expense').required()
              .messages({ 'any.only': 'Type must be income or expense' }),
  category: Joi.string().trim().min(1).max(100).required(),
  date:     Joi.date().iso().max('now').default(() => new Date())
              .messages({ 'date.max': 'Date cannot be in the future' }),
  notes:    Joi.string().trim().max(500).allow('').default(''),
})

const update = Joi.object({
  amount:   Joi.number().positive().precision(2).max(999999999),
  type:     Joi.string().valid('income', 'expense'),
  category: Joi.string().trim().min(1).max(100),
  date:     Joi.date().iso().max('now'),
  notes:    Joi.string().trim().max(500).allow(''),
}).min(1).messages({ 'object.min': 'At least one field is required to update' })

const query = Joi.object({
  type:     Joi.string().valid('income', 'expense'),
  category: Joi.string().trim().max(100),
  from:     Joi.date().iso(),
  to:       Joi.date().iso().min(Joi.ref('from')),
  page:     Joi.number().integer().min(1).default(1),
  limit:    Joi.number().integer().min(1).max(100).default(20),
}).messages({ 'date.min': '"to" must be greater than or equal to "from"' })

module.exports = { create, update, query }
