const authService        = require('../services/auth.service')
const catchAsync         = require('../utils/catchAsync')
const { success, created } = require('../utils/response')

exports.register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body)
  created(res, user)
})

exports.login = catchAsync(async (req, res) => {
  const data = await authService.login(req.body)
  success(res, data)
})

exports.me = (req, res) => success(res, req.user)
