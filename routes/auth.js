const express = require('express')

const { protect } = require('../middleware/auth')
const { registerUser, loginUser, getMe, logout, updateDetails, updatePassword } = require('../controllers/auth')

const router = express.Router()

const validate = require('../middleware/validate')
const userSchema = require('../models/validations/userSchema')

router.post('/register', validate(userSchema), registerUser)
// router.post('/register', registerUser)
router.post('/login', loginUser)

router.get('/me', protect, getMe)
// TODO:  logout, updateDetails, updatePassword

router.get('/logout', protect, logout)
router.put('/updatedetails', protect, updateDetails)
router.put('/updatepassword', protect, updatePassword)

module.exports = router
