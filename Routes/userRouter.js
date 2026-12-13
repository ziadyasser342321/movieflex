const express=require('express');
const userController=require('./../controller/userController.js');
const authcontroller=require('./../controller/authcontroller.js')

const router=express.Router();

router.route('/getusers').get(userController.getallusers)
router.route('/updatepassword').patch(authcontroller.protected,userController.updatepassword)
router.route('/updateMe').patch(authcontroller.protected,userController.updateMe)
router.route('/deleteMe').patch(authcontroller.protected,userController.deleteMe)

module.exports=router;