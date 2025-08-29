const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const pool = require('../config/db')

class User {
  static async create(user) {
    try {
      console.log('create called')
      let { name, email, password, role } = user

      const salt = await bcrypt.genSalt(10)
      const hashedPassword = await bcrypt.hash(password, salt)

      let sql_query = `INSERT INTO users (id, name, email, password, role) VALUES (UUID(), ?, ?, ?, ?)`

      const [rows] = await pool.query(sql_query, [name, email, hashedPassword, role])

      console.log('Result:', rows)

      return await this.findByEmail(email, false)
    } catch (err) {
      console.error('❌ Error in create:', err.message)
      throw err // rethrow so controller can handle it
    }
  }

  static async findByEmail(email, withPassword = false) {
    console.log('findByEmail called')
    try {
      let sql_query = withPassword
        ? `SELECT id, name, email, password, role FROM users WHERE email = ?`
        : `SELECT id, name, email, role FROM users WHERE email = ?`

      // pool.query returns [rows, fields]
      const [rows] = await pool.query(sql_query, [email])

      console.log('Result:', rows)

      return rows[0] // return first user or undefined
    } catch (err) {
      console.error('❌ Error in findByEmail:', err.message)
      throw err // rethrow so controller can handle it
    }
  }

  static async findById(id) {
    console.log('findById called')

    try {
      let sql_query = `SELECT id, name, email, role FROM users WHERE id = ?`

      // pool.query returns [rows, fields]
      const [rows] = await pool.query(sql_query, [id])

      console.log('Result:', rows)

      return rows[0] // return first user or undefined
    } catch (err) {
      console.error('❌ Error in findById:', err.message)
      throw err // rethrow so controller can handle it
    }
  }

  static async comparePassword(enteredPassword, hashedPassword) {
    return await bcrypt.compare(enteredPassword, hashedPassword)
  }

  // Generate JWT
  static generateJwtToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '1h',
    })
  }
}
module.exports = User
