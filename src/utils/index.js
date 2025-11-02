const bcrypt = require("bcrypt")
const saltRounds = 10

const isEmpty = (val) => {
  return val === undefined ||
    val == null ||
    val.length == 0 ||
    Object.keys(val).length === 0
    ? true
    : false
}

const saltAndHashPassword = async (password) => {
  const salt = await bcrypt.genSalt(saltRounds)
  const hashedPassword = await bcrypt.hash(password, salt)

  return { salt, hashedPassword }
}

const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword)
}

function generateOtp() {
  return Math.floor(Math.random() * 1000000).toString()
}

module.exports = { isEmpty, saltAndHashPassword, comparePassword, generateOtp}
