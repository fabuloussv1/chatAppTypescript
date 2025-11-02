require("dotenv").config();
const {
  isEmpty,
  saltAndHashPassword,
  comparePassword,
  generateOtp,
} = require("../utils");
const messages = require("../messages");
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken");
const sendEmail = require("../services/email_services");
const {user,Otp} = require("../../models");
const { default: axios } = require("axios");

const createUser = async (req, res) => {
  const { firstName, lastName, email, password, phone } =
    req.body;
  try {
    const Checkuser = await user.findOne({
      where: { email: email },
    });

    if (!isEmpty(Checkuser)) {
      return res.status(400).json({
        message: messages.userAlreadyExists,
      });
    }
    // if(password !== comparePassword) {
    //   throw new Error("Passwords do not match");  
    // }

    const { salt, hashedPassword } = await saltAndHashPassword(password);

    const insertIntoUser = {
      userId: uuidv4(),
      firstName: firstName,
      lastName: lastName,
      email: email,
      passwordhash: hashedPassword,
      passwordSalt: salt,
      phone: phone,
    };

    // await wallet.create({
    //   wallet_id: uuidv4(),
    //   balance: 0,
    //   user_id: insertIntoUser.user_id,
    // })
    // console.log("object:", userId);
    await user.create(insertIntoUser);

    const newotp = generateOtp();

    await sendEmail(email, "Your OTP", { otp: newotp }, "otp");

    const expires_At = new Date(Date.now() + 9 * 60 * 1000);
    await Otp.create({
      email: email,
      otp: newotp,
      expired_at: expires_At,
    });

    res.status(200).json({
      message: "Check your email for OTP",
    });
  } catch (error) {
    
    res.status(400).json({
      message: error.message || "Something went wrong",
      
    });
  }
};

const verifyUser = async (req, res) => {
  const { email, otp } = req.params;
  console.log(email, otp); 
  try {
    const checkUserEmail = await Otp.findOne({ where: { email, otp } });
    
    
    if (!checkUserEmail) {
      throw new Error("Invalid OTP");
    }

    if (checkUserEmail.expired_at <= new Date()) {
      throw new Error("OTP has expired");
    }

    await user.update({ isEmailVerified: 1 }, { where: { email: email } });
    await Otp.destroy({ where: { email: email } });

    const getUser = await user.findOne({
      where: { email: email },
    });

    await sendEmail(
      email,
      "WELCOME TO GALLERY 611",
      { name: `${getUser.firstName} ${getUser.lastName}` },
      "welcome"
    );

    res.status(200).json({
      message: "User created successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};

const resendOtp = async (req, res) => {
  const { email } = req.params;

  try {
    const otpRecord = await Otp.findOne({ where: { email } });
   

    if (otpRecord.expired_at > new Date()) {
      await sendEmail(email, "Your OTP", { otp: otpRecord.otp }, "otp");
      

      return res.status(200).json({
        message: "OTP resent successfully",
      });
    }
      // const expiresAt = new Date(Date.now() + 3 * 60 * 1000);
    if (otpRecord.expired_at <= new Date()) {
      const newOtp = generateOtp();
      const newExpiresAt = new Date(Date.now() + 3 * 60 * 1000); // 3 minutes

      await Otp.destroy({ where: { email } });
      await Otp.create({
        email,
        otp: newOtp,
        expires_at: newExpiresAt,
      });

      await sendEmail(email, "Your OTP", { otp: newOtp }, "otp");

      return res.status(200).json({
        message: "New OTP generated and sent",
      });
    }
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};

const userLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const Checkuser = await user.findOne({ where: { email: email } });
    if (isEmpty(Checkuser)) {
      return res.status(400).json({ 
        message: messages.userNotFound,
      });
    }

    const isMatch = await comparePassword(password, Checkuser.passwordhash);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    if (Checkuser.isEmailVerified === false) {
      return res.status(400).json({
        message: messages.Emailnotverifed,
      });
    }

    const payload = { email: Checkuser.email, id: uuidv4() };


    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXP },
      
      function (err, token) {
        if (err) {
          return res.status(400).json({
            message: "Something went wrong",
          });
        }
        res.setHeader("authorization", token);
        
        console.log("object:", token);
        res.status(200).json({
          message: "User logged in successfully",
        });
      }
    );
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();

    res.status(200).json({
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};
const getSingleUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await user.findOne({ where: { user_id: id },attributes: { exclude: ['passwordHash', 'passwordSalt'] } });

    // delete user.passwordHash;

    res.status(200).json({
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { oldPassword, newPassword } = req.body;

    const checkDBForPW = await user.findOne({ where: { id: id } });

    const checkIfPWIsCorrect = await comparePassword(
      oldPassword,checkDBForPW.passwordHash
    );

    if (checkIfPWIsCorrect === false) {
      throw new Error("Incorrect password");
    }
    if (newPassword === oldPassword) {
      throw new Error("New password cannot be same as old password");
    }

    const { salt, hashedPassword } = await saltAndHashPassword(newPassword);

    await user.update(
      { passwordHash: hashedPassword, passwordSalt: salt },
      { where: { id: id } }
    );

    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(401).json({
      message: error.message || "Something went wrong",
    });
  }
};
// const changePassword = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { oldPassword, newPassword } = req.body;

//     // Validate new password strength
//     if (newPassword.length < 8) {
//       return res.status(400).json({ message: "Password must be 8+ characters" });
//     }

//     const userRecord = await User.findOne({ where: { user_id: id } });
//     if (!userRecord) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     const isMatch = await comparePassword(oldPassword, userRecord.passwordHash);
//     if (!isMatch) {
//       return res.status(401).json({ message: "Incorrect password" });
//     }

//     if (newPassword === oldPassword) {
//       return res.status(400).json({ 
//         message: "New password must differ from old password" 
//       });
//     }

//     const { salt, hashedPassword } = await saltAndHashPassword(newPassword);

//     await User.update(
//       { passwordHash: hashedPassword, passwordSalt: salt },
//       { where: { user_id: id } }
//     );

//     return res.status(200).json({ message: "Password updated successfully" });

//   } catch (error) {
//     console.error("Password change error:", error);
//     return res.status(500).json({ message: "Internal server error" });
//   }
// };

const startForgetPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const isEmailAvailable = await user.findOne({ where: { email: email } });

    if (isEmpty(isEmailAvailable)) {
      throw new Error(messages.userNotFound);
    }
    const newOtp = generateOtp();
    const expiredAt = new Date(Date.now() + 6 * 60 * 1000);
    await sendEmail(email, "Reset password", { otp: newOtp }, "resetPassword");
    await Otp.create({ email, otp: newOtp, expiresAt: expiredAt });

    res.status(200).json({
      message: "Otp sent successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};
const completeForgetPassword = async (req, res) => {
  const { email, otp } = req.params;
  const { password } = req.body;
  try {
    const isEmailAvailable = await Otp.findOne({
      where: { email: email, otp },
    });

    if (isEmpty(isEmailAvailable)) {
      throw new Error(messages.wrongOtp);
    }
    if (isEmailAvailable.otp !== otp || isEmailAvailable.email !== email) {
      throw new Error(messages.wrongOtp);
    }

    // if (isEmailAvailable.expires_At <= new Date()) {
    //   throw new Error(messages.otpExpired)
    // }
    const { salt, hashedPassword } = await saltAndHashPassword(password);
    await user.update(
      { passwordHash: hashedPassword, passwordSalt: salt },
      { where: { email: email } }
    );
    await Otp.destroy({ where: { email: email } });
    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};
const startFundAccount = async (req, res) => {
  const { amount } = req.body;
  const { email } = req.params;

  try {
    const transaction = await axios(
      `${process.env.PAYSTACK_BASEURL}/transaction/initialize`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        data: {
          amount: amount * 100,
          email: email,
        },
      }
    );

    res.status(200).json({
      message: "Transaction initialized successfully",
      data: transaction.data,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Something went wrong",
    });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getSingleUser,
  userLogin,
  verifyUser,
  resendOtp,
  changePassword,
  startForgetPassword,
  completeForgetPassword,
  startFundAccount,
};
