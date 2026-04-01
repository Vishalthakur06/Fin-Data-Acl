const mongoose = require('mongoose')

const recordSchema = new mongoose.Schema({
  amount:    { type: Number, required: true },
  type:      { type: String, enum: ['income', 'expense'], required: true },
  category:  { type: String, required: true, trim: true },
  date:      { type: Date, default: Date.now },
  notes:     { type: String, trim: true, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true })

recordSchema.index({ deletedAt: 1, type: 1, date: -1 })
recordSchema.index({ deletedAt: 1, category: 1 })
recordSchema.index({ createdBy: 1, deletedAt: 1 })

module.exports = mongoose.model('Record', recordSchema)
