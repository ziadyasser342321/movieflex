const express=require('express');
const authcontroller=require('../controller/authcontroller.js');

const router=express.Router();

router.route('/signup').post(authcontroller.signup);
router.route('/login').post(authcontroller.login);
router.route('/forgetPassword').post(authcontroller.forgotPassword);
router.route('/resetPassword/:token').patch(authcontroller.resetPassword);

module.exports=router;