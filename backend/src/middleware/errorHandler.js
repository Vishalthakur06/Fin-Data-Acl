const ApiError = require('../utils/ApiError')

const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError)
    return res.status(err.statusCode).json({ success: false, error: err.message })

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0]
    return res.status(409).json({ success: false, error: `${field} already exists` })
  }

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ')
    return res.status(400).json({ success: false, error: message })
  }

  if (err.name === 'CastError')
    return res.status(400).json({ success: false, error: 'Invalid ID format' })

  if (err.name === 'JsonWebTokenError')
    return res.status(401).json({ success: false, error: 'Invalid token' })

  if (err.name === 'TokenExpiredError')
    return res.status(401).json({ success: false, error: 'Token expired' })

  console.error(err)
  res.status(500).json({ success: false, error: 'Internal server error' })
}

module.exports = errorHandler
