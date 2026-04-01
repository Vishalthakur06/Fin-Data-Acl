const { Router }          = require('express')
const { getAll, getOne, create, update, remove } = require('../controllers/record.controller')
const { authenticate, authorize } = require('../middleware/auth')
const validate            = require('../middleware/validate')
const validateObjectId    = require('../middleware/validateObjectId')
const v                   = require('../validations/record.validation')

const router = Router()
router.use(authenticate)

router.get('/',       validate(v.query, 'query'),                              getAll)
router.get('/:id',    validateObjectId,                                        getOne)
router.post('/',      authorize('analyst', 'admin'), validate(v.create),       create)
router.patch('/:id',  authorize('analyst', 'admin'), validateObjectId, validate(v.update), update)
router.delete('/:id', authorize('admin'),            validateObjectId,         remove)

module.exports = router
