const Record = require('../models/Record')

exports.summary = async () => {
  const result = await Record.aggregate([
    { $match: { deletedAt: null } },
    {
      $group: {
        _id:   '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avg:   { $avg: '$amount' },
        max:   { $max: '$amount' },
        min:   { $min: '$amount' },
      }
    },
  ])

  const income  = result.find(r => r._id === 'income')  || { total: 0, count: 0, avg: 0, max: 0, min: 0 }
  const expense = result.find(r => r._id === 'expense') || { total: 0, count: 0, avg: 0, max: 0, min: 0 }

  return {
    income: {
      total: income.total,
      count: income.count,
      avg:   Math.round(income.avg || 0),
      max:   income.max,
      min:   income.min,
    },
    expense: {
      total: expense.total,
      count: expense.count,
      avg:   Math.round(expense.avg || 0),
      max:   expense.max,
      min:   expense.min,
    },
    netBalance:   income.total - expense.total,
    totalRecords: income.count + expense.count,
  }
}

exports.byCategory = async () => {
  const data = await Record.aggregate([
    { $match: { deletedAt: null } },
    {
      $group: {
        _id:   { type: '$type', category: '$category' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avg:   { $avg: '$amount' },
      }
    },
    { $sort: { total: -1 } },
  ])

  return data.map(d => ({
    type:     d._id.type,
    category: d._id.category,
    total:    d.total,
    count:    d.count,
    avg:      Math.round(d.avg),
  }))
}

exports.trends = async (period = 'monthly') => {
  if (!['monthly', 'weekly'].includes(period)) period = 'monthly'

  const dateFormat = period === 'weekly'
    ? { year: { $isoWeekYear: '$date' }, week: { $isoWeek: '$date' } }
    : { year: { $year: '$date' },        month: { $month: '$date' } }

  const data = await Record.aggregate([
    { $match: { deletedAt: null } },
    {
      $group: {
        _id:   { ...dateFormat, type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } },
  ])

  return data
}

exports.recent = async (limit = 10) => {
  const safeLimit = Math.min(Number(limit) || 10, 50)
  return Record.find({ deletedAt: null })
    .populate('createdBy', 'name email')
    .sort({ date: -1, createdAt: -1 })
    .limit(safeLimit)
}
