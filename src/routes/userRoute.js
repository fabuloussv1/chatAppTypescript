const express = require("express")
const {
  createUser,
  getAllUsers,
  getSingleUser,
  userLogin,
  verifyUser,
  resendOtp,
  changePassword,
  startForgetPassword,
  completeForgetPassword,
} = require("../controllers/userController")
const { authorization } = require("../middlewares/authorization")
const validationmiddleware = require("../middlewares/validationMiddleware")
const {
  createUserSchema,
  loginSchema,
  changePasswordSchema,
} = require("../validations/userValidation")
const router = express.Router()

router.post("/create", validationmiddleware(createUserSchema), createUser)

router.post("/login", validationmiddleware(loginSchema), userLogin)

router.get("/all/get", getAllUsers)

router.get("/get", authorization, getSingleUser)

router.get("/verify/:email/:otp", verifyUser)

router.get("/resend/otp/:email", resendOtp)

router.patch(
  "/change/password",
  authorization,
  validationmiddleware(changePasswordSchema),
  changePassword
)

router.get("/start/forget/password", startForgetPassword)

router.patch("/complete/forget/password/:email/:otp", completeForgetPassword)

module.exports = router
