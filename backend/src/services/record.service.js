const Record   = require('../models/Record')
const ApiError = require('../utils/ApiError')

exports.getAll = async ({ type, category, from, to, page, limit }) => {
  const filter = { deletedAt: null }

  if (type)     filter.type     = type
  if (category) filter.category = new RegExp(category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  if (from || to) {
    filter.date = {}
    if (from) filter.date.$gte = new Date(from)
    if (to)   filter.date.$lte = new Date(to)
  }

  const skip = (page - 1) * limit

  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Record.countDocuments(filter),
  ])

  return {
    total,
    page,
    limit,
    pages:   Math.ceil(total / limit),
    hasNext: page < Math.ceil(total / limit),
    hasPrev: page > 1,
    records,
  }
}

exports.getOne = async (id) => {
  const record = await Record.findOne({ _id: id, deletedAt: null })
    .populate('createdBy', 'name email')
  if (!record) throw new ApiError(404, 'Record not found')
  return record
}

exports.create = async (data, userId) => {
  const record = await Record.create({ ...data, createdBy: userId })
  return record.populate('createdBy', 'name email')
}

exports.update = async (id, data, user) => {
  const record = await Record.findOne({ _id: id, deletedAt: null })
  if (!record) throw new ApiError(404, 'Record not found')

  if (user.role === 'analyst' && String(record.createdBy) !== String(user._id))
    throw new ApiError(403, 'Analysts can only edit their own records')

  Object.assign(record, data)
  await record.save()
  return record.populate('createdBy', 'name email')
}

exports.remove = async (id, user) => {
  const record = await Record.findOne({ _id: id, deletedAt: null })
  if (!record) throw new ApiError(404, 'Record not found')

  record.deletedAt = new Date()
  record.deletedBy = user._id
  await record.save()
}
