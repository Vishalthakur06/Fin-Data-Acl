const jwt     = require('jsonwebtoken')
const User    = require('../models/User')
const ApiError = require('../utils/ApiError')
const config  = require('../config')

const authenticate = async (req, res, next) => {
  try {
    const auth = req.headers.authorization
    if (!auth?.startsWith('Bearer '))
      return next(new ApiError(401, 'Missing or invalid authorization header'))

    const token   = auth.split(' ')[1]
    const payload = jwt.verify(token, config.jwtSecret)

    const user = await User.findById(payload.id).select('-password')
    if (!user)            return next(new ApiError(401, 'User no longer exists'))
    if (user.status === 'inactive') return next(new ApiError(403, 'Account is inactive'))

    req.user = user
    next()
  } catch (err) {
    next(err)
  }
}

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return next(new ApiError(403, `Access denied. Required roles: ${roles.join(', ')}`))
  next()
}

module.exports = { authenticate, authorize }
