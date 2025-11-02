const nodemailer = require("nodemailer")
const path = require("path")
const fs = require("fs")
const hbs = require("handlebars")

const readAndSendEmail = async (data, views) => {
  const pathName = path.join(__dirname, `../views/${views}.hbs`)
  const source = fs.readFileSync(pathName, "utf8")
  const template = hbs.compile(source)
  const result = template(data)

  return result
}

// In your Node.js email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: 'eibahdah@gmail.com',
    pass: 'ufjn jvdd fivo vlkp' // Use the generated app password here
  },
  tls: {
    rejectUnauthorized: false // For testing only, remove in production
  }
});
// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: "eibahdah@gmail.com",
//     pass: process.env.GOOGLE_APP_PASSWORD,
//   },
// });

async function sendEmail(mailTo, subject, data, views) {
  const html = await readAndSendEmail(data, views)
  
  const mailOptions = {
    from: "eibahdah@gmail.com",
    to: mailTo,
    subject: subject,
    html: html,
  }
  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Error sending email: ", error)
    } else {
      console.log("Email sent: ", info.response)
    }
  })
}

module.exports = sendEmail

// console.log("__dirname", __dirname)
// console.log("path:", path.join(__dirname, "../views/otp.hbs"))

// const resuklt = path.join(__dirname, "../views/otp.hbs")
// console.log("path:", fs.readFileSync(path.join(__dirname, "../../wale.txt"), "utf8"))
