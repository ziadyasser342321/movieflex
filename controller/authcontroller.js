const User=require('./../models/userlogmodel.js');
const asyncErrorHandler=require('./../utiles/asynchandler.js');
const CustomeError=require('./../utiles/apperror.js');
const jwt=require('jsonwebtoken');
const sendemail=require('./../utiles/email.js');
const crypto=require('crypto')

const signToken=(id)=>{
        // const token= jwt.sign({id:newuser._id},process.env.SECRET_STR,{expiresIn:process.env.login_expires})
    return jwt.sign({id},process.env.SECRET_STR,{expiresIn:process.env.LOGIN_EXPIRES})
}

const createSendData=(user,statuscode,res)=>{
    const token =signToken(user._id);

    const option={
        maxAge:process.env.LOGIN_EXPIRES,
        httpOnly:true
    }

    if(process.env.NODE_ENV==='production') {
        option.secure=true
    }
    
    res.cookie('jwt',token,option)

    user.password=undefined;

    res.status(statuscode).json({
        status:'success',
        token,
        data:{
            user
        }
    })
}

const signup= asyncErrorHandler (async (req,res,next)=>{
    const newuser=await User.create(req.body);

    createSendData(newuser,201,res)
}
);

const login=asyncErrorHandler(async(req,res,next)=>{
    const {email,password}=req.body;
    if(!email || !password) {
       return next(new CustomeError('please enter your email & password',401));
    }
    
    const user=await User.findOne({email}).select('+password');

    // const ismatch=await user.comparePassword(password,user.password);

    if(!user || !(await user.comparePassword(password,user.password))){
       return next(new CustomeError('you entered a wrong email & password',401));
    }

    createSendData(user,201,res);
});

const protected=asyncErrorHandler(async (req,res,next)=>{
    const testToken=req.headers.authorization;
    let token;
    if(testToken && testToken.startsWith('Bearer')){
        token = testToken.split(' ')[1];
    }

    if(!token){
      return  next(new CustomeError('you are not logged in !',401))
    }
    
    const decodedToken=jwt.verify(token,process.env.SECRET_STR);
    console.log(decodedToken)

    const user=await User.findById(decodedToken.id);
    if(!user){
      const error=new CustomeError('the user with the given token does not exist',401);
      return next(error)
    }
    const ispasswordchange=await user.isPasswordChanged(decodedToken.iat);
    if(ispasswordchange){
        return next(new CustomeError('password recently changed, please login again!',401))
    }

    req.user=user;
    next();
});

const restrict=(role)=>{
    return (req,res,next)=>{
        if(role!==req.user.role){
            const error=new CustomeError('you are not have permission to do this action!',403);
            return next(error);
        }
        next()
    }
}

// const restrict=(...role)=>{
//     return (req,res,next)=>{
//         if(role.includes(req.user.role)){
//             const error=new CustomeError('you are not have permission to do this action!',403);
//             next(error);
//         }
//         next()
//     }
// }
const forgotPassword=asyncErrorHandler(async (req,res,next)=>{
    const user=await User.findOne({email:req.body.email});
    if(!user){
        return next(new CustomeError('we cannot find the user with given email',404))
    }

    const resetToken=user.createPasswordResetToken();
    user.save({validateBeforeSave:false})

    const reseturl=`${req.protocol}://${req.get('host')}/api/v1/user/resetPassword/${resetToken}`;
    const message=`we have recevied a password reset request, please use the below link to reset password\n\n${reseturl}\n\nthis reset password link will be valid only for 10 minutes.`;

try {    
    await sendemail({
        email:user.email,
        subject:'password change request recevied',
        message:message
    })
    res.status(200).json({
        status:"success",
        message:"password reset link send to user email"
    })
} 
catch (err){
    console.log(err)
 user.passwordResetToken=undefined;
 user.passwordResetTokenExpired=undefined;
 user.save({validateBeforeSave:false});

 return next(new CustomeError('there was an error sending password reset email, please try again later!',500))
}
});

const resetPassword=asyncErrorHandler(async(req,res,next)=>{
    const token=crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user=await User.findOne({passwordResetToken:token,passwordResetTokenExpired:{$gt:Date.now()}});

    if(!user){
        return next(new CustomeError('token is invalid or has expired!',400))
    }

    user.password=req.body.password;
    user.confirmpassword=req.body.confirmpassword;
    user.passwordResetToken=undefined;
    user.passwordResetTokenExpired=undefined;
    user.passwordChangedAt=Date.now();

    await user.save();
    
    createSendData(user,200,res)
});


module.exports={signup,login,protected,restrict,forgotPassword,resetPassword,createSendData,signToken};