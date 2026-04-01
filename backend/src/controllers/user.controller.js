const userService              = require('../services/user.service')
const catchAsync               = require('../utils/catchAsync')
const { success, created, deleted } = require('../utils/response')

exports.getAll = catchAsync(async (req, res) => {
  const users = await userService.getAll()
  success(res, users)
})

exports.getOne = catchAsync(async (req, res) => {
  const user = await userService.getOne(req.params.id)
  success(res, user)
})

exports.create = catchAsync(async (req, res) => {
  const user = await userService.create(req.body)
  created(res, user)
})

exports.update = catchAsync(async (req, res) => {
  const user = await userService.update(req.params.id, req.body, req.user._id)
  success(res, user)
})

exports.remove = catchAsync(async (req, res) => {
  await userService.remove(req.params.id, req.user._id)
  deleted(res, 'User deleted successfully')
})
