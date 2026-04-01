const { Router } = require('express')
const { register, login, me } = require('../controllers/auth.controller')
const { authenticate }        = require('../middleware/auth')
const validate                = require('../middleware/validate')
const v                       = require('../validations/auth.validation')

const router = Router()

router.post('/register', validate(v.register), register)
router.post('/login',    validate(v.login),    login)
router.get('/me',        authenticate,         me)

module.exports = router
