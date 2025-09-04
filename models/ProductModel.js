const pool = require('../config/db')

class ProductModel {
  static async create(body) {
    try {
      let { title, description, price, stock, categoryId } = body

      let sql_query = `INSERT INTO products (id, title, description, price, stock,categoryId) VALUES (UUID(), ?, ?, ?, ?, ?)`

      const [rows] = await pool.query(sql_query, [title, description, price, stock, categoryId])

      console.log('Result:', rows)

      //   return await this.findByEmail(email, false)
    } catch (err) {
      console.error('❌ Error in create:', err.message)
      throw err // rethrow so controller can handle it
    }
  }

  static async findById(id) {
    try {
      let sql_query = `SELECT * FROM  products WHERE id = ? `
      const [rows] = await pool.query(sql_query, [id])
      console.log('Result:', rows)
      return rows[0]
    } catch (err) {
      console.error('❌ Error in findById:', err.message)
      throw err // rethrow so controller can handle it
    }
  }

  // 📌 Get all products (with optional pagination + category filter)
  static async findAll({ categoryId = null, page = 1, limit = 10 }) {
    try {
      const offset = (page - 1) * limit
      const whereClause = categoryId ? 'WHERE categoryId = ?' : ''

      const [rows] = await pool.query(
        `SELECT * FROM products ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        categoryId ? [categoryId, limit, offset] : [limit, offset]
      )

      const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM products ${whereClause}`, categoryId ? [categoryId] : [])

      const total = countResult[0].total
      const totalPages = Math.ceil(total / limit)

      return { page, limit, total, totalPages, data: rows }
    } catch (err) {
      console.error('❌ Error in Product.findAll:', err.message)
      throw err
    }
  }

  // 📌 Update product
  static async update(id, updates) {
    try {
      const { title, description, price, imageUrls, stock, categoryId } = updates
      const sql = `
        UPDATE products 
        SET title=?, description=?, price=?, imageUrls=?, stock=?, categoryId=?, updatedAt=NOW() 
        WHERE id=?
      `
      await pool.query(sql, [title, description, price, JSON.stringify(imageUrls || []), stock, categoryId, id])

      // return updated product
      return await this.findById(id)
    } catch (err) {
      console.error('❌ Error in Product.update:', err.message)
      throw err
    }
  }

  // 📌 Delete product
  static async delete(id) {
    try {
      const sql = `DELETE FROM products WHERE id = ?`
      const [result] = await pool.query(sql, [id])
      return result.affectedRows > 0
    } catch (err) {
      console.error('❌ Error in Product.delete:', err.message)
      throw err
    }
  }
} // end of class

module.exports = ProductModel
