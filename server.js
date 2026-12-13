// npm start to use script
const mongoose=require("mongoose");
// config function first search on .env in same folder

 require("dotenv").config({path:'./config.env'}); 
//  require("dotenv").config(); 

 process.on('uncaughtRejection',(err)=>{
  console.log(err.name,err.message);
  console.log('uncaught error happened ! shutting down...');
  process.exit(1);
})


const app=require("./app.js")

mongoose.connect(process.env.url_mongosh).then((conn)=>{
  //  console.log(conn); 
  console.log('db connect successfuly');
})

const port=process.env.port||3000;
// console.log(app.get('env'));

// console.log(process.env);


const server=app.listen(port,()=>{
    console.log("server has started")
})

 process.on('unhandledRejection',(err)=>{
  console.log(err.name,err.message)
  console.log('unexecpeted error happened ! shutting down...')
  server.close(()=>{
    process.exit(1)

  })
})
