require('dotenv').config({ path: './config/config.env' })

const colors = require('colors')
const mysql = require('mysql2/promise')

const pool = mysql.createPool({
  host: process.env.SQL_HOST,
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.SQL_DATABASE, // we can put the schema name in here

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

const connectDB = async () => {
  try {
    const connection = await pool.getConnection()
    console.log(colors.green(`🐬 MySQL connected: ${process.env.SQL_HOST}`.bold))
    connection.release()
  } catch (err) {
    console.error(colors.red('❌ MySQL connection failed: '), err.message)
    process.exit(1)
  }
}
connectDB()
module.exports = pool
