var posts=["posts/year2023/","posts/year2022/","posts/shanghai/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };