const User     = require('../models/User')
const ApiError = require('../utils/ApiError')

exports.getAll = () => User.find().select('-password').sort({ createdAt: -1 })

exports.getOne = async (id) => {
  const user = await User.findById(id).select('-password')
  if (!user) throw new ApiError(404, 'User not found')
  return user
}

exports.create = async (data) => {
  const user = await User.create(data)
  return { id: user._id, name: user.name, email: user.email, role: user.role, status: user.status }
}

exports.update = async (id, data, requesterId) => {
  if (String(id) === String(requesterId) && data.status === 'inactive')
    throw new ApiError(400, 'You cannot deactivate your own account')

  const user = await User.findByIdAndUpdate(
    id, data, { new: true, runValidators: true }
  ).select('-password')

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

exports.remove = async (id, requesterId) => {
  if (String(id) === String(requesterId))
    throw new ApiError(400, 'You cannot delete your own account')

  const user = await User.findByIdAndDelete(id)
  if (!user) throw new ApiError(404, 'User not found')
}
