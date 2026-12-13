class Apifeatures{
    constructor (query,querystr){
      this.query=query;
      this.querystr=querystr;
    }
    filter(){
    const allowfields=new Set(Object.keys(this.query.schema.obj));
    let queryobj={...this.querystr};
    Object.keys(queryobj).forEach((el)=>{
      if(!allowfields.has(el)){
        delete queryobj[el]
      }
    })

    queryobj=JSON.parse(JSON.stringify(queryobj).replace(/\b(gte|gt|lte|lt)\b/g,match=>`$${match}`));
    this.query=this.query.find(queryobj);
    return this;
    }

    sort(){
    if(this.querystr.sort){
      let sortby=this.querystr.sort.split(',').join(' ');
      this.query=this.query.sort(sortby)
    }else {
      this.query=this.query.sort('name')
    }
    return this;
    }

    limitfields(){
      if(this.querystr.fields){
      let limited=this.querystr.fields.split(',').join(' ');
      this.query=this.query.select(limited)
    } else {
      this.query=this.query.select('-__v')
    }
    return this;
    }

    pagination (){
        
    let limit=this.querystr.limit*1 || 10;
    let page=this.querystr.page*1 || 1;
    let skip=(page-1)*limit;
    this.query=this.query.skip(skip).limit(limit);

    // const moviesCounter=await Movie.countDocuments();
    // if(skip>=moviesCounter) {
    //     throw new Error('this page is not found');
    // }
    
    return this;
    }
}

module.exports=Apifeatures;