const qs=require("qs");
const express=require("express");
// const morgan=require("morgan");
const moviesrouter=require('./Routes/movrouter.js');
const authRouter=require('./Routes/authRouter.js');
const userRouter=require('./Routes/userRouter.js');
const CustomeError=require('./utiles/apperror.js');
const glopalErrorHandler=require('./controller/errorController.js')
const ratelimit=require('express-rate-limit');
const sanitize=require('express-mongo-sanitize');
const helmet=require('helmet');

let app =express();
app.use(helmet());

app.set("query parser", (str) => qs.parse(str));
// if(process.env.NODE_ENV==='develp'){
//     app.use(morgan('dev'));
// }

const limiter=ratelimit({
    windowMs:1000*15*60,
    limit:5,
    message:"we have recevied too many requests from this IP,please try again after 15 minutes"
})

app.use('/api',limiter);


app.use(express.static('./staticservice'));
app.use(express.json({limit:'20kb'}));
app.use(sanitize())


// app.use((req,res,next)=>{
//     console.log("custome middlewhere")
//     next()
// })

app.use('/api/v1/movies',moviesrouter)
app.use('/api/v1/auth',authRouter)
app.use('/api/v1/user',userRouter)
app.all(/.*/,(req,res,next)=>{
    // res.status(404).json({
    //     status:'fail',
    //     message:`cant find ${req.originalUrl} on the server!`
    // })

    // const err=new Error(`cant find ${req.originalUrl} on the server!`);
    // err.status='fail';
    // err.statusCode=404;

    const err=new CustomeError(`cant find ${req.originalUrl} on the server!`,404);
    next(err)
});
app.use(glopalErrorHandler)
module.exports=app;


