# WJX Studio — 图片云主页

纯静态网站（HTML + CSS + JS），不需要安装任何东西，可以直接放到 GitHub Pages。

## 文件
```
website/
  index.html          主页（图片云）
  project.html        项目页模板（所有项目共用，用 ?id= 区分）
  css/style.css       样式
  js/config.js        ★ 只需要改这个：网站名、形状、颜色、项目列表
  js/logo-shape.js    燕子 logo 的形状（SVG 路径）
  js/cloud.js         图片云的程序
  js/project.js       项目页的程序
  assets/img/         图片
```

## 常用修改（都在 js/config.js）
- **加项目**：在 `PROJECTS` 里复制一个 `{ ... }`，改 id、标题、图片。
- **换形状**：`shape: "logo"`，也可以 `"circle"`、`"heart"`、`{ type: "text", text: "金光" }` 等。
- **用精确的 logo**：把 logo 的 .svg 用记事本打开，把 `<path d="...">` 的内容贴到 `js/logo-shape.js` 的 `d`，`viewBox` 也照着改。
  或者把黑白 logo PNG 放到 `assets/shape.png`，然后写 `shape: { type: "image", src: "assets/shape.png" }`（这个方式要在服务器/GitHub Pages 上才有效）。
- **图片数量 / 大小**：`tiles`、`tileSize`、`sizeVariety`。
- **以后转到 WordPress**：在项目里加 `link: "https://你的wordpress网址/项目"`，点击图片就会直接跳到那里。
- 正式上线前可以把 `showShapeSwitcher` 改成 `false`，隐藏右下角的形状按钮。

## 本地预览 + 编辑主页图片云
在 website 文件夹里打开 PowerShell：
```
python serve.py
```
- 网站：http://localhost:8765/
- 编辑模式：http://localhost:8765/index.html?edit
  点图片调整大小 / 删除 / 恢复，点「保存」后写入 `js/cloud-settings.js`，普通主页马上生效。
  上传 GitHub 时把 `js/cloud-settings.js` 一起上传。
- 加了新图片后运行一次 `python make-thumbs.py`（生成云里用的小图）。

## 上传到 GitHub Pages
1. 在 GitHub 新建仓库，例如 `你的用户名.github.io`（公开）。
2. 把 website 文件夹里的**所有内容**上传到仓库根目录（网页上 “Add file → Upload files” 拖进去即可）。
3. 仓库 Settings → Pages → Source 选 `main` 分支、`/ (root)`，保存。
4. 一两分钟后访问 `https://你的用户名.github.io`。

## 搜索引擎（Google）—— 上传前运行 build.py
改了 `js/config.js`（名字、About、项目列表、`seo` 设置）或 `js/content.js` 之后，运行一次：
```
python build.py
```
它把文字直接写进各个页面的 HTML（Google 不运行脚本也能读到），为每个项目生成自己的页面
（例如 `techno-domestication.html`，名字来自项目的 `slug`），并更新 `sitemap.xml`、`robots.txt`。
项目页的 .html 是自动生成的，不要直接改；HTML 里的 `<!--bake:...-->`、`<!--seo-->` 注释不要删。
旧地址 `project.html?id=...` 会自动跳到新页面。
