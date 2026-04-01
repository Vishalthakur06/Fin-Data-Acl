require('dotenv').config()
const express      = require('express')
const mongoose     = require('mongoose')
const cors         = require('cors')
const config       = require('./config')
const errorHandler = require('./middleware/errorHandler')

const app = express()
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.use('/auth',      require('./routes/auth'))
app.use('/users',     require('./routes/users'))
app.use('/records',   require('./routes/records'))
app.use('/dashboard', require('./routes/dashboard'))

app.use((req, res) => res.status(404).json({ error: 'Route not found' }))
app.use(errorHandler)

mongoose.connect(config.mongoUri)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(config.port, () =>
      console.log(`Server running on http://localhost:${config.port}`)
    )
  })
  .catch(err => { console.error('DB connection failed:', err); process.exit(1) })
