const express = require('express');
const router = express.Router();
const authcontoller = require('../controllers/auth.controller')
//user auth APIs
router.post('/user/register',authcontoller.registerUser);
router.post('/user/login',authcontoller.loginUser);
router.get('/user/logout',authcontoller.logoutUser);

//food partner auth APIs
router.post('/food-partner/register',authcontoller.registerFoodPartner);
router.post('/food-partner/login',authcontoller.loginFoodPartner);
router.get('/food-partner/logout',authcontoller.logoutFoodPartner);


module.exports = router;