const asyncHandler = require('../middleware/async')
const Product = require('../models/Product')
const ErrorResponse = require('../utils/errorResponse')
const mongoose = require('mongoose')
const Category = require('../models/Category')
const ProductModel = require('../models/ProductModel')

exports.createProduct = asyncHandler(async (req, res, next) => {
  // const product = await Product.create(req.body)
  const product = await ProductModel.create(req.body)
  res.status(201).json({ success: true, data: product })
})

// @desc    Get all products (with pagination + optional categoryId filter)
// @route   GET /api/v1/products
// @access  Public

exports.getProducts = asyncHandler(async (req, res, next) => {
  let { categoryId, page = 1, limit = 10 } = req.query

  // convert to integers
  page = parseInt(page, 10)
  limit = parseInt(limit, 10)

  const result = await ProductModel.findAll({ categoryId, page, limit })

  res.status(200).json({
    success: true,
    ...result, // includes page, limit, total, totalPages, data
  })
})

// @desc    Get Product
// @route   Get /api/v1/products/:productId
// @acsess  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params

  const product = await ProductModel.findById(productId)

  if (!product) {
    return next(new ErrorResponse(`Product ${productId} not found`, 404))
  }

  res.status(200).json({ success: true, data: product })
})

// @desc    Update product
// @route   PUT /api/v1/products/:productId
// @access  Private (Admin only)
exports.updateProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params

  const updated = await Product.update(productId, req.body)

  if (!updated) {
    return next(new ErrorResponse(`Product ${productId} not found`, 404))
  }

  res.status(200).json({ success: true, message: 'Product updated' })
})

// @desc    Delete product
// @route   DELETE /api/v1/products/:productId
// @access  Private (Admin only)
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params

  const deleted = await Product.delete(productId)

  if (!deleted) {
    return next(new ErrorResponse(`Product ${productId} not found`, 404))
  }

  res.status(200).json({ success: true, message: 'Product deleted' })
})

// @desc    Update Product
// @route   PUT /api/v1/products/:productId
// @acsess  Private (Admin only)
// TODO: pass it throght midlleware first to check if we have the product by id
exports.updateProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params

  const product = await Product.findByIdAndUpdate(
    productId,
    { $set: req.body },

    //   {new:true} : will return the new updated Model

    {
      new: true,
      runValidators: true,
    }
  )

  res.status(200).json({ success: true, data: product })
})

// @desc    Delete Product
// @route   DELETE /api/v1/products/:productId
// @acsess  Private (Admin only)
// TODO: pass it throght midlleware first to check if we have the product by id
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params
  const product = await Product.findById(productId)

  await product.deleteOne()

  res.status(200).json({ success: true, data: {} })
})
