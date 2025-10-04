require('dotenv').config();
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const ejs = require('ejs');
const authRoute = require('./auth/auth.js');
const blogRoute =require('./blog/blog.js');
const profileRoute = require('./blog/userBlogs.js');
const authMiddleware =require('./authMiddleware/auth.js');
const cookieParser =require('cookie-parser');
const Post = require('./models/Post.js');
const blogsPage = require('./blog/blogsPage.js');
const { GetObjectCommand } = require('@aws-sdk/client-s3');

mongoose.connect(process.env.MONGOOSE_URI);

app.set("view engine", "ejs");

app.use(cookieParser());
app.use(express.urlencoded({extended:false}));
app.use(express.json());

app.use("/",authRoute);
app.use("/",blogRoute);
app.use("/",blogsPage);
app.use("/",profileRoute);

app.get("/",(req,res)=>{
    res.render("home");
});



app.listen(process.env.PORT);
