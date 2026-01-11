const express=require("express");
const router=express.Router();
const URL=require("../models/url");
const { restrictTo }=require('../middlewares/auth');

router.get("/", async (req, res) => {
  return res.render("home", {
    urls: [],   // no URLs for public users
  });
});

router.get('/admin/urls',restrictTo(["ADMIN"]),async (req, res) => {
  if(!req.user) return res.redirect("/login");
  const allURLs=await URL.find({});
  return res.render("home",{
    urls:allURLs,
  });
})

router.get('/dashboard',restrictTo(["NORMAL","ADMIN"]),async (req, res) => {
  if(!req.user) return res.redirect("/login");
  const allURLs=await URL.find({createdBy:req.user._id});
  return res.render("home",{
    urls:allURLs,
  });
})

router.get('/signup',async (req, res) => {
  return res.render("signup");
})

router.get('/login',async (req, res) => {
  return res.render("login");
})

router.get("/logout", (req, res) => {
  res.clearCookie('token').redirect("/");
});

module.exports=router;