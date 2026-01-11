const express=require("express");
const path=require("path");
const cookieParser=require("cookie-parser");
const {restrictTo,checkforAuthentication}=require('./middlewares/auth');

const {connectToMongoDB}=require("./connection");

//Routes
const urlRoute =require("./routes/url");
const URL=require("./models/url");
const staticRoute=require("./routes/staticRouter");
const userRoute =require("./routes/user");


const app=express();
const PORT=8001;

connectToMongoDB("mongodb://localhost:27017/url-shortener").then(()=>
    console.log("MongoDB connected")
);

//MiddleWare
app.use(express.json());
app.use(express.urlencoded({extended:false}))
app.use(cookieParser());

//view 
app.set("view engine","ejs");
app.set("views",path.resolve("./views"));
app.get('/test', async (req, res) => {
  const allURLs=await URL.find({});
  return res.render("home",{
    urls:allURLs,
  });
});

app.use(checkforAuthentication);
app.use('/url',restrictTo(["NORMAL","ADMIN"]),urlRoute);
app.use('/user',userRoute);
app.use('/',staticRoute);  


app.get('/:shortId', async (req, res) => {
  try {
    const shortId = req.params.shortId;

    const entry = await URL.findOneAndUpdate(
      { shortId },
      { $push: { visitHistory: { timestamp: Date.now() } } },
      { new: true } // return the updated document
    );

    if (!entry) {
      return res.status(404).send('Short URL not found');
    }

    res.redirect(entry.redirectURL); // make sure field name matches schema
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
});





app.listen(PORT,()=>{console.log(`Server started at port : ${PORT}`)})