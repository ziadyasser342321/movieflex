const {readFileSync,writeFile}=require('fs')

let movies=JSON.parse(readFileSync('./data/movies.json'));

const checkId=((req,res,next,value)=>{

  console.log(`movie id is ${value}`);

  let index=movies.findIndex(el=>el.id===value*1)
if(index===-1){
  return res.status(404).json({
    status:"fail",
    message:`the id you enter is ${value} and is invaild`
  })}

  next()
})

const validateBody=((req,res,next)=>{
  if(!req.body.name || !req.body.releaseyear){
    return res.status(400).json({
      status:"fail",
      message:"invalid information entered"
    })
  }
  next()
})

const getallmovies=(req,res)=>{
  res.status(200).json({
    status:"success",
    count:movies.length,
    data:{
      movies:movies
    }
  })
}

const selectmovie=(req,res)=>{
let id=req.params.id*1;
let selectedmovie = movies.find(el => id===el.id)
// if(!selectedmovie){
//   return res.status(404).json({
//     status:"fail",
//     message:`the id you enter is ${id} and is invaild`
//   })
// }
res.json({
  status:"success",
  data : {
    movie:selectedmovie
  }
})
}

const addmovie=(req,res)=>{
  let newid=movies[movies.length-1].id+1;
  const newmovie=Object.assign({id:newid},req.body);
  movies.push(newmovie)
  writeFile('./data/movies.json',JSON.stringify(movies),(err)=>{
    res.status(200).json({
      status:"success",
      data : {
        movie:newmovie
      }
    });
  })
}

const updatemovie=(req,res)=>{
 let id=req.params.id*1;

//  let selmovie=movies.find(el=>el.id===id);
//  let index=movies.indexOf(selmovie);

 let index=movies.findIndex(el => el.id===id);

//  if(!index){
//   return res.status(404).json({
//     status:"fail",
//     message:"cannot get the movie of that id"
//   })
//  }
 Object.assign(movies[index],req.body);
//  movies[index]=selmovie;
 writeFile('./data/movies.json',JSON.stringify(movies),(err)=>{
  res.status(200).json({
    status:"success",
    data:{
      movie:movies[index]
    }
  })
 })

}

const deletemovie=(req,res)=>{
 let id=req.params.id*1;
 let index=movies.findIndex(el => el.id===id);
//  if(index===-1){
//   return res.status(404).json({
//     status:"fail",
//     message:"the movie of that id cant be deleted (not found)"
//   })
// }
movies.splice(index,1);
writeFile('./data/movies.json',JSON.stringify(movies),()=>{
  res.status(200).json({
    status:"success",
    message:"movie deleted successfily"
  })
})
}

module.exports={getallmovies,deletemovie,updatemovie,addmovie,selectmovie,checkId,validateBody};