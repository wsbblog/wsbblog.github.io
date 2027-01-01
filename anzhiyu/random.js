var posts=["posts/year2022/","posts/year2023/","posts/shanghai/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };