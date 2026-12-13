const User=require('./../models/userlogmodel.js');
const asyncErrorHandler=require('./../utiles/asynchandler.js');
const CustomeError=require('./../utiles/apperror.js');
const jwt=require('jsonwebtoken');
const {createSendData,signToken}=require('./authcontroller.js');

const filter=(obj,...allowfields)=>{
    let newobj={};
    Object.keys(obj).forEach(el=>{
        if(allowfields.includes(el)){
            newobj[el]=obj[el]
        }
    })
    return newobj;
}

const getallusers=asyncErrorHandler(async (req,res,next)=>{
const user=await User.find()

  res.status(200).json({
    status:'success',
    length:user.length,
    data:{
        user
    }
  })
})

const updatepassword=asyncErrorHandler(async (req,res,next)=>{
  const {oldpassword,newpassword,confirmpassword}=req.body;
  const user=await User.findById(req.user.id).select('+password');

  if(!user){
   return next(new CustomeError('cant find your account, please login again!',400))
  }

  if(!(await user.comparePassword(oldpassword,user.password))){
    return next(new CustomeError('password you provided is wrong, please enter a correct password!',401))
  }

  user.password=newpassword;
  user.confirmpassword=confirmpassword;
  user.passwordChangedAt=Date.now();

  await user.save();

  createSendData(user,200,res)
});

const updateMe=asyncErrorHandler(async (req,res,next)=>{
   if(req.body.password || req.body.confirmpassword){
    return next(new CustomeError('you cant update your password using this endpoint!',401))
   }

   const newobj=filter(req.body,['name','email','photo'])
   const updateuser=await User.findByIdAndUpdate(req.user.id,newobj,{runValidators:true,new:true})

   res.status(200).json({
    status:'success',
    data:{
        user:updateuser
    }
   })
});

const deleteMe=asyncErrorHandler(async (req,res,next)=>{
  await User.findByIdAndUpdate(req.user.id,{Active:'false'});

  res.status(204).json({
    status:'success',
    data:null
  })
})

module.exports={updatepassword,updateMe,deleteMe,getallusers}