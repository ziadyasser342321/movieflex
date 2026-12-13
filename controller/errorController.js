const CustomeError=require('./../utiles/apperror.js');

const deverrors=(res,error)=>{
      res.status(error.statusCode).json({
        status:error.statusCode,
        message:error.message,
        stacktrace:error.stack,
        error
});
}

const castErrorHandler=(error)=>{
  return new CustomeError(`invalid value for ${error.path} : ${error.value}`,400)
}

const duplicatekayvalue=(error)=>{
  return new CustomeError(`there is already a movie with name: ${error.keyValue.name}, please use another!`,400)
}

const validationerrorhandler=(error)=>{
  // error.message=error.message.replace(/^Movie validation failed/,'Invalid input data')
  const errors=Object.values(error.errors).map(el => el.message)
  const message=`Invalid input data:${errors.join('. ')}`
  return new CustomeError(message,400)
}

const tokenExpiredhandler=(err)=>{
  const error=new CustomeError('jwt expired, please login agian!',401);
  return error;
};

const tokenErrorHandler=(err)=>{
  return new CustomeError('Invalid token, please login again!',401);
}

const proderrors=(res,error)=>{
    if(error.isOperational){
    res.status(error.statusCode).json({
        status:error.statusCode,
        message:error.message,
    })
    }
    else{
        res.status(500).json({
            status:'error',
            message:'something went wrong! please try again later.'
        })
    }
}

module.exports=(error,req,res,next)=>{
     error.statusCode=error.statusCode || 500;
     error.status=error.status || 'error';

    if(process.env.NODE_ENV==='development'){
      deverrors(res,error);
    }

    
    else if(process.env.NODE_ENV==='production'){
      let err=error;

      if(err.name==='CastError') err=castErrorHandler(err);
      if(err.code===11000) err=duplicatekayvalue(err);
      if(err.name==='ValidationError') err=validationerrorhandler(err);
      if(err.name==='TokenExpiredError') err=tokenExpiredhandler(err);
      if(err.name==='JsonWebTokenError') err=tokenErrorHandler(err);

      proderrors(res,err);
    }
}