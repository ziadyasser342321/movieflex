// make the field hide in shema {select:false}  like password in line 22

const mongoose=require("mongoose");
const fs=require('fs');
const validator=require('validator');

const movieshema=new mongoose.Schema({
  name:{ 
    type:String,
    required:[true,'name movie is required feild'],
    minlength:[4,'name of movie less than 4 character'],
    unique:true ,
    trim:true
    // validate:[validator.isAlpha,'name of movie should contains only alphabets']

    // validate:{
    //   validator:(v)=>validator.isAlpha(v),
    //   message:'name of movie should contains only alphabets'
    // }
  },

  // password:{
  //   type:String,
  //   require:[true,'please enter the password'],
  //   select:false
  // },

  description:{ 
    type:String,
    require:[true,'description of movie is required feild'],
    trim:true
  },
  duration: {
  type:Number,
  required:[true,'duration is required field']
},
  ratings:{
    type:Number,

    // min:[1,'ratings should be 1.0 or above'],
    // max:[10,'ratings should be less than or equal 10']
    validate:{
      validator:function(value){
      return value>=1 && value<=10
      // we can use this and its refers to document
    },
    message:'Rating {VALUE} must be between 1 and 10 '
    // message:props=>`value ${props.value} must be between 1 and 10 `
  }
  },
  totalRating:Number,
  releaseYear:{
    type:Number,
    require:[true,"releaseyear of movie is required field"]
  },
  releaseDate:Date,
  createdate:{
    type:Date,
    default:new Date()
  },
  genres:{
    type:[String],
    require:[true,"genres is required field"],
  // enum: {
        //      values: ["Action", "Adventure", "Sci-Fi", "Thriller", "Crime", "Drama", "Comedy", "Romance", "Biography"],
        //      message: "This genre does not exist"
  // }
  },
  
  directors:{
    type:[String],
    require:[true,"directors is required field"]
  },
  actors:{
    type:[String],
    require:[true,"actors is required field"]
  },
  createdBy:String,
  coverImage:{
    type:String,
    require:[true,"converImage is required field"]
  },
  price:{
    type:Number,
    require:[true,"price is required field"]
  }
},{
  toJSON:{virtuals:true},
  toObject:{virtuals:true}
})

movieshema.virtual('durationInHour').get(function(){
  let str=Math.floor(this.duration/60) + 'h'+this.duration%60 + 'm';
  return str
});

movieshema.pre('save',function(next){
  this.createdBy='mango'
  next();
});

movieshema.post('save',function(doc,next){
  const content=`this document name ${this.name} and created by ${this.createdBy}\n`;

  fs.writeFile('./files/test.txt',content,{flag:'a'},()=>{});

  next();
});

movieshema.pre(/^find/,function(next){
  this.timestatr=Date.now();
  this.find({releaseYear:{$gte:2012}})
  next();
});

movieshema.post(/^find/,function(docs,next){
  this.timeend=Date.now();
  const content=`query toke ${this.timeend-this.timestatr} milisecond to fetch document\n `;

 fs.writeFile('./files/test.txt',content,{flag:'a'},(err)=>{
  if(err)console.log(err.message)
 })
  next();
});

movieshema.pre('aggregate',function(next){
  const pipeline=this.pipeline();
  pipeline.unshift({$match :{releaseYear:{$gte:2012}}});
  console.log('query middleware on aggregate is done')
  next()
})
const Movie=mongoose.model('Movie',movieshema)



module.exports=Movie;