const dashboardService   = require('../services/dashboard.service')
const catchAsync         = require('../utils/catchAsync')
const { success }        = require('../utils/response')

exports.summary = catchAsync(async (req, res) => {
  const data = await dashboardService.summary()
  success(res, data)
})

exports.byCategory = catchAsync(async (req, res) => {
  const data = await dashboardService.byCategory()
  success(res, data)
})

exports.trends = catchAsync(async (req, res) => {
  const data = await dashboardService.trends(req.query.period)
  success(res, data)
})

exports.recent = catchAsync(async (req, res) => {
  const data = await dashboardService.recent(req.query.limit)
  success(res, data)
})
