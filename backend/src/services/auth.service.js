const jwt      = require('jsonwebtoken')
const User     = require('../models/User')
const ApiError = require('../utils/ApiError')
const config   = require('../config')

exports.register = async ({ name, email, password, role }) => {
  const count = await User.countDocuments()
  const user  = await User.create({
    name, email, password,
    role: count === 0 ? 'admin' : (role || 'viewer'),
  })
  return { id: user._id, name: user.name, email: user.email, role: user.role, status: user.status }
}

exports.login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password)))
    throw new ApiError(401, 'Invalid email or password')

  if (user.status === 'inactive')
    throw new ApiError(403, 'Your account has been deactivated. Contact admin.')

  const token = jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: config.jwtExpiry })
  return {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  }
}
