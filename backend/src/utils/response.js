const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, data })

const created = (res, data) => success(res, data, 201)

const deleted = (res, message = 'Deleted successfully') =>
  res.status(200).json({ success: true, message })

module.exports = { success, created, deleted }
