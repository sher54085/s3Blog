const {S3Client,GetObjectCommand,PutObjectCommand} = require('@aws-sdk/client-s3');
const {getSignedUrl}=require('@aws-sdk/s3-request-presigner');
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({storage:storage});
const express = require('express');
const { route } = require('../auth/auth');
const Router = express.Router();
const Post = require('../models/Post');
const authMiddleware = require('../authMiddleware/auth');
const User = require('../models/User');
const s3Client = new S3Client({
    region:process.env.REGION,
});

Router.get("/blog/upload",(req,res)=>{
    res.render("uploadBlog");
});

Router.post("/blog/upload",authMiddleware,upload.fields([{name:"text",maxCount:1},{name:"picture",maxCount:1}]),async (req,res)=>{
    const { buffer, originalname, mimetype } = req.files.picture[0];
    const blogText = req.body.text;
    if(!buffer||!blogText) return res.send("incomplete data.");
    try {
        const key = `/blog/posts/${Date.now() + originalname}`;
        const command = new PutObjectCommand({
            Bucket:process.env.BUCKET,
            Key:key,
            ContentType:mimetype,
            Body:buffer
        });
        await s3Client.send(command);
        await Post.create({
            image:key,
            text:req.body.text,
            user:req.user.id
        });
    
        res.redirect("/blogs");
    } catch (error) {
        res.status(500).json({message:error.message,error:error});
    }
});


// Router.delete("/delete",(req,res)=>{
    
// });


module.exports = Router;