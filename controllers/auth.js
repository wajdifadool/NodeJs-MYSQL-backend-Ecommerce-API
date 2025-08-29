const asyncHandler = require('../middleware/async')
const ErrorResponse = require('../utils/errorResponse')

const UserModel = require('../models/UserModel')
const User = require('../models/User')

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
exports.registerUser = asyncHandler(async (req, res, next) => {
  console.log('registerUser called')
  const { name, email, password, role } = req.body

  let existingUser = await UserModel.findByEmail(email)

  if (existingUser) {
    return next(new ErrorResponse('Email already registered', 409))
  }

  const user_obj = { name, email, role, password }
  let user = await UserModel.create(user_obj)

  console.log(user)
  sendTokenResponse(user, 201, res)
})

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body

  // Validate email & password
  if (!email || !password) {
    return next(new ErrorResponse('Please provide email and password', 400))
  }

  // Check for user
  const user = await UserModel.findByEmail(email, true)

  // const user = await User.findOne({ email }).select('+password')
  if (!user) {
    return next(new ErrorResponse('Invalid credentials', 401))
  }

  const isMatch = await UserModel.comparePassword(password, user.password)
  if (!isMatch) {
    return next(new ErrorResponse('Invalid credentials', 401))
  }

  sendTokenResponse(user, 200, res)
})

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  // const user = await UserModel.findById(req.user.id)
  res.status(200).json({ success: true, data: req.user })
})

// @desc    Log out user and clear Cookie
// @route   GET /api/v1/auth/logi
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  // to do , in real world application:
  //  clear the token from the forntend
  //  add unvalid tokens to some black list
})

// @desc      Update user details
// @route     PUT /api/v1/auth/updatedetails
// @access    Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
  }

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  })

  res.status(200).json({
    success: true,
    data: user,
  })
})

// @desc      Update password
// @route     PUT /api/v1/auth/updatepassword
// @access    Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password')

  // Check current password
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return next(new ErrorResponse('Password is incorrect', 401))
  }

  user.password = req.body.newPassword
  await user.save()

  sendTokenResponse(user, 200, res)
})

// 🛠 Send token in response
const sendTokenResponse = (user, statusCode, res) => {
  const token = UserModel.generateJwtToken(user.id)
  const options = {
    // 30 days experies
    expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 864e5),
    httpOnly: true,
  }

  if (process.env.NODE_ENV === 'production') {
    options.secure = true
  }

  res.status(statusCode).cookie('token', token, options).json({ success: true, token: token })
}
