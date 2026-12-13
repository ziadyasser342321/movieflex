const mongoose=require('mongoose');
const validator=require('validator');
const bcrypt=require('bcrypt');
const crypto=require('crypto');

const usershema=new mongoose.Schema({
    name:{
        type:String,
        required:[true,'name is required field'],
    },
    email:{
        type:String,
        required:[true,'email is required field'],
        unique:true,
        lowercase:true,
        validate:[validator.isEmail,'invalid email entered']
    },
    password:{
        type:String,
        required:[true,'password is required field'],
        minlength:[8,'password must more than 8 character'],
        select:false
    },
    confirmpassword:{
       type:String,
       required:true,
       validate:{
        validator:function(value){
            return value===this.password
        },
         message: 'Passwords do not match'
       }
    },
    role:{
        type:String,
        enum:['user','admin'],
        default:'user'
    },
    Active:{
        type:String,
        default:'true',
        select:false
    },
    photo:String,
    passwordChangedAt:{
        type:Date,
        default:Date.now
    },
    passwordResetToken:String,
    passwordResetTokenExpired:Date
});

usershema.pre(/^find/,function(next){
    this.find({Active:{$ne:"false"}})
    next()
})
usershema.pre('save',async function(next){
    if(!this.isModified('password')) return next();
    
    this.password=await bcrypt.hash(this.password,10);
    this.confirmpassword=undefined;
    next();
});

usershema.methods.comparePassword=async function(paswd,paswdDB){
    return await bcrypt.compare(paswd,paswdDB)
}

usershema.methods.isPasswordChanged=async function(jwtpass){
 if(this.passwordChangedAt){
    const PCItimeStamp=parseInt(this.passwordChangedAt.getTime()/1000)
    console.log(PCItimeStamp,jwtpass);
    return PCItimeStamp>jwtpass
 }
  return false;
};

usershema.methods.createPasswordResetToken=function(){
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.passwordResetToken=crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetTokenExpired=Date.now()+10*1000*60;

  console.log(resetToken,this.passwordResetToken)

 return resetToken;
}

const User=mongoose.model('User',usershema);

module.exports=User;