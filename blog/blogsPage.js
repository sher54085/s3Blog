const Router = require("express").Router();
const authMiddleware = require("../authMiddleware/auth");
const Post = require("../models/Post.js");
const User = require("../models/User.js");
const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3Client = new S3Client({
  region: process.env.REGION,
});

Router.get("/blogs", authMiddleware, async (req, res) => {
  const posts = await Post.find().populate("user", "username");

  async function showPost(post) {
    const command = new GetObjectCommand({
      Bucket: process.env.BUCKET,
      Key: post.image,
    });
    const url = await getSignedUrl(s3Client, command);
    return { url: url, text: post.text, user: post.user.username }; 
  }
  const postsArray = await Promise.all(posts.map(showPost));

  res.render("blogsPage", { posts: postsArray });
});

module.exports = Router;
