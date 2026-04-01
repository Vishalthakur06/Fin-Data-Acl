const recordService            = require('../services/record.service')
const catchAsync               = require('../utils/catchAsync')
const { success, created, deleted } = require('../utils/response')

exports.getAll = catchAsync(async (req, res) => {
  const data = await recordService.getAll(req.query)
  success(res, data)
})

exports.getOne = catchAsync(async (req, res) => {
  const record = await recordService.getOne(req.params.id)
  success(res, record)
})

exports.create = catchAsync(async (req, res) => {
  const record = await recordService.create(req.body, req.user._id)
  created(res, record)
})

exports.update = catchAsync(async (req, res) => {
  const record = await recordService.update(req.params.id, req.body, req.user)
  success(res, record)
})

exports.remove = catchAsync(async (req, res) => {
  await recordService.remove(req.params.id, req.user)
  deleted(res, 'Record soft-deleted successfully')
})
