const foodPartnerModel = require("../models/foodpartner.model");
const UserModel = require('../models/user.model');
const jwt = require("jsonwebtoken");

async function authFoodPartnerMiddleware(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const foodPartner = await foodPartnerModel.findById(decoded.id).select('_id name email').exec();

    console.log(foodPartner);
    if (!foodPartner) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }
    req.foodPartner = foodPartner;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
}

async function authUserMiddleware(req, res, next) {
  const token = req.cookies.token;

  if(!token){
    return res.status(401).json({
      message:"Please login first"
    })
  }

  try{
    const decode = jwt.verify(token,process.env.JWT_SECRET);

    const user = await UserModel.findById(decode.id);

    req.user = user
    next();
  }catch(err){
    return res.status(404).json({
      message:"Anauthorized"
    })
  }
}


module.exports = {
  authFoodPartnerMiddleware,
  authUserMiddleware
};

