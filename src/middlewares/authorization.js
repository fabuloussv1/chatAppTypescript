const jwt = require("jsonwebtoken")
const {user,event}  = require("../../models")



const authorization = (req, res, next) => {
  const { authorization } = req.headers

  if (!authorization) {
    return res.status(400).json({
      message: "You are not authorized",
    })
  }
  const token = authorization.split(" ")[1]
  jwt.verify(token, process.env.JWT_SECRET, async function (err, decoded) {
    if(err){
      return res.status(400).json({
        message: "You are not authorized"
      })

    }
    const checkDB = await user.findOne({
      where: { email: decoded.email }})
     req.params.userId = checkDB.userId
    //  req.user = { id: decoded.userId, email: decoded.email };
    next();
  });
};


    
module.exports = { authorization }
