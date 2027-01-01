/*
 * @Description: 入口文件
 * @Author: 安知鱼
 * @Email: anzhiyu-c@qq.com
 * @Date: 2022-10-22 17:43:06
 * @LastEditTime: 2023-02-12 18:54:09
 * @LastEditors: 安知鱼
 */
"use strict";

const pug = require("pug");
const path = require("path");
const urlFor = require("hexo-util").url_for.bind(hexo);
const util = require("hexo-util");
hexo.extend.generator.register("anzhiyu_music", function (locals) {
  const config = hexo.config.anzhiyu_music || hexo.theme.config.anzhiyu_music;

  if (!(config && config.enable)) return;

  const data = {
    id: config.id ? config.id : "8152976493",
    server: config.server ? config.server : "netease",
    customJS: config.customJS ? config.customJS : "https://npm.elemecdn.com/hexo-anzhiyu-music@1.0.1/assets/js/music.js",
    customCSS: config.customCSS ? config.customCSS : "https://npm.elemecdn.com/hexo-anzhiyu-music@1.0.1/assets/css/music.css",
  };
  //渲染页面
  const content = pug.renderFile(path.join(__dirname, "./assets/html.pug"), data);

  //样式资源
  const css_text = `<link rel="stylesheet" href="${data.customCSS}" />`
  //全局脚本资源
  const js_text = `<script async data-pjax src="${data.customJS}"></script>`;

  // 注入全局脚本资源
  hexo.extend.injector.register("body_end", js_text, "default");

  // 注入脚本资源
  hexo.extend.injector.register('head_end', css_text, "default");
  
  const pathPre = "music";

  let pageDate = {
    content: content,
    top_img: false,
    aplayer: true,
    top_img: false,
    comments: false,
    aside: false
  };

  if (config.front_matter) {
    pageDate = Object.assign(pageDate, config.front_matter);
  }

  return {
    path: pathPre + "/index.html",
    data: pageDate,
    layout: ["page", "post"],
  };
});
