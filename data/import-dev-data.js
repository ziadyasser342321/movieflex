const mongoose=require("mongoose");
require("dotenv").config({path:'./test/config.env'});   
const Movie=require("./../module/moviesmodel.js");
const {readFileSync}=require("fs");

mongoose.connect(process.env.url_mongosh);

const movies=JSON.parse(readFileSync("./data/movies.json",'utf-8'));

// movies.forEach(element => element.length=Object.keys(element).length);

const deletecontent=async ()=>{
    try{
        await Movie.deleteMany();
        console.log("data deleted successfully");
    }catch(err){
        console.log(err.message);
    }
    process.exit();
}

const insertdata=async()=>{
    try{
        await Movie.create(movies);
        console.log("data imported successfully");

    }catch(err){
        console.log(err.message);
    }
}

if(process.argv[2]==='--import'){
    insertdata();
}
if(process.argv[2]==='--delete'){
    deletecontent();
}

// node import-dev-data.js --import

// process.argv={
//   'C:\\Program Files\\nodejs\\node.exe',
//   'C:\\path\\to\\your\\app.js',
//   '--import'
// }
