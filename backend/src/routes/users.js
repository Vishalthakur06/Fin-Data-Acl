const { Router }       = require('express')
const { getAll, getOne, create, update, remove } = require('../controllers/user.controller')
const { authenticate, authorize } = require('../middleware/auth')
const validate         = require('../middleware/validate')
const validateObjectId = require('../middleware/validateObjectId')
const v                = require('../validations/user.validation')

const router = Router()
router.use(authenticate, authorize('admin'))

router.get('/',       getAll)
router.get('/:id',    validateObjectId,                  getOne)
router.post('/',      validate(v.create),                create)
router.patch('/:id',  validateObjectId, validate(v.update), update)
router.delete('/:id', validateObjectId,                  remove)

module.exports = router
