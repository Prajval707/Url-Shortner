const shortid = require('shortid');
const URL=require('../models/url.js');
async function handleGenerateShortURL(req,res) {

    const { redirectURL }=req.body;
    if(!redirectURL ){
        return res.status(400).json({error:"url is required"});
    }


    //Short url creation
    const shortId=shortid.generate(); 
    
    await URL.create({
        shortId,          // normalize name
        visitHistory: [],
        redirectURL,
        createdBy:req.user._id,
    });

    return res.render("home",{id:shortId});

    // return res.status(200).json({id:shortId});
}

async function handleGetAnalytics(req,res) {
    const shortId=req.params.shortId;
    const result= await URL.findOne({shortId});
    return res.json({
        totalClicks:result.visitHistory.length,
        analytics:result.visitHistory,
    });
}


module.exports={handleGenerateShortURL,handleGetAnalytics};