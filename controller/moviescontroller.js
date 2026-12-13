const Movie=require('./../models/moviesmodel.js');
const Apifeatures=require('./../utiles/queryobj.js');
const asyncHandlerFunction=require('./../utiles/asynchandler.js');
const CustomeError = require('../utiles/apperror.js');

const highestrate=(req,res,next)=>{
  Object.defineProperty(req,"query",{
    value:{...req.query,limit:5,sort:"-ratings"},
    writable:true ,
    enumerable:true
  });
  next();
}

const getallmovies=asyncHandlerFunction(async (req,res)=>{

    const features=new Apifeatures(Movie.find(),req.query)
    .filter()
    .sort()
    .limitfields()
    .pagination();
  const movies=await features.query;
  res.status(200).json({
      status:"success",
      length:movies.length,
      data:{
        movies
      }
    })

});

const selectmovie=asyncHandlerFunction(async (req,res,next)=>{
    const movie=await Movie.findById(req.params.id);
    if(!movie){
     const err=new CustomeError('movie not found By that Id from selected movie route',404);
     return next(err);
    }
      res.status(200).json({
      status:"success",
      data:{
        movie
      }
    })

})

const addmovie=asyncHandlerFunction(async (req,res)=>{
   const movie=await Movie.create(req.body);
   res.status(200).json({
    status:"successful",
    data :{
     movie:movie
    }
   })
})

const updatemovie=asyncHandlerFunction(async (req,res,next)=>{
    const updatemovie= await Movie.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true})

      if(!updatemovie){
      const err=new CustomeError('movie of that Id not found from update movie route',404);
      return next(err)
    }
    res.status(200).json({
    status:"successful",
    data :{
     movie:updatemovie
    }
   })

})

const deletemovie=asyncHandlerFunction(async (req,res,next)=>{

  const movie=await Movie.findByIdAndDelete(req.params.id);
  
  if(!movie){
  return next(new CustomeError("movie cannot be deleted (not found)",404))
  }

  res.status(200).json({
   status:"successful",
   data:{
     movie
   }
  })
})

const getmovies=asyncHandlerFunction(async (req,res)=>{

    const movies=await Movie.aggregate([
      {$match:{ratings:{$gte:4.5}}},
      {$group:{
        _id:"$releaseYear",
        countmovies:{$sum:1},
        avgrating:{$avg:"$ratings"},
        avgprice:{$avg:"$price"},
        minprice:{$min:"$price"},
        maxprice:{$max:"$price"},
        totalprice:{$sum:"$price"},
        moviesname:{$push:'$name'}
      }},
      {$sort:{countmovies:-1}},
      {$limit:1}
    ]);

    res.status(200).json({
      status:"success",
      count:movies.length,
      data:{
        movies
      }
    })
})

const getmoviesbygenre=asyncHandlerFunction(async (req,res)=>{
  const genre=req.params.genre;
  const movies=await Movie.aggregate([
    {$unwind:"$genres"},
    {$match:{genres:genre}},
    {$group:{
      _id:'$genres',
      countmovies:{$sum:1},
      totalprice:{$sum:'$price'},
      moviesname:{$push:'$name'}
    }},
    
    {$addFields:{catagory:'$_id'}},
    {$project:{_id:0}}
  ]);

    res.status(200).json({
      status:"success",
      count:movies.length,
      data:{
        movies
      }
    })
})
module.exports={getallmovies,deletemovie,updatemovie,addmovie,selectmovie,highestrate,getmovies,getmoviesbygenre};