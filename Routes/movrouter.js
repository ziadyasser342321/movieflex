const express=require("express");

const moviesrouter=require('./../controller/moviescontroller.js');
const authcontroller=require('./../controller/authcontroller.js');

const router=express.Router();

// router.param("id",checkId)

// app.get('/api/v1/movies',getallmovies)
// app.get('/api/v1/movies/:id',selectmovie)
// app.post('/api/v1/movies',addmovie)
// app.patch('/api/v1/movies/:id',updatemovie)
// app.delete('/api/v1/movies/:id',deletemovie)

router.route('/movie-stage').get(moviesrouter.getmovies)
router.route('/movie-genre/:genre').get(moviesrouter.getmoviesbygenre)
router.route('/high-rated').get(moviesrouter.highestrate,moviesrouter.getallmovies)

router.route('/')
.get(authcontroller.protected,moviesrouter.getallmovies)
.post(moviesrouter.addmovie);


router.route('/:id')
.get(authcontroller.protected,moviesrouter.selectmovie)
.patch(moviesrouter.updatemovie)
.delete(authcontroller.protected,authcontroller.restrict('admin'),moviesrouter.deletemovie);

module.exports=router;
