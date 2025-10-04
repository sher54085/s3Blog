const {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const express = require("express");
const { route } = require("../auth/auth");
const Router = express.Router();
const Post = require("../models/Post");
const authMiddleware = require("../authMiddleware/auth");
const User = require("../models/User");
const s3Client = new S3Client({
  region: process.env.REGION,
});

Router.get("/profile", authMiddleware, async (req, res) => {
  try {
  const posts = await Post.find({ user: req.user.id }).populate(
    "user",
    "username"
  );
  async function showPost(post) {
    const command = new GetObjectCommand({
      Bucket: process.env.BUCKET,
      Key: post.image,
    });
    const url = await getSignedUrl(s3Client, command);
    return {
      url: url,
      text: post.text,
      user: post.user.username,
      postKey: post.image,
    };
  }
  const postsArray = await Promise.all(posts.map(showPost));

  res.render("profile", { posts: postsArray, user: req.user.username });  
  } catch (error) {
    res.status(500).json({message:"server error fetching data.",error:error.message});
  }
  });

Router.post("/post/delete", async (req, res) => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: process.env.BUCKET,
      Key: req.body.post,
    });

    await Post.deleteOne({ image: req.body.post });

    await s3Client.send(command);

    res.redirect("/profile");
  } catch (error) {
    res
      .status(500)
      .send({ message: "error deleting post", error: error.message });
  }
});

module.exports = Router;
