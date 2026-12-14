/* =========================================================
   网站设置 SITE SETTINGS  —— 主要只需要改这个文件
   ========================================================= */
window.SITE = {
  name: "Wang Jingxin",
  tagline: "3D Visual Art · Digital Design · Installation",

  /* ---------- 搜索引擎 SEO ----------
     这里的内容会写进每个页面给 Google 看的部分（标题、简介、人物资料）。
     ★ 改了这里、About 文字或项目内容之后，运行一次:  python build.py   然后再上传。 */
  seo: {
    url: "https://wangjingxin.online",
    person: "Jingxin Wang",                    // 搜索结果里用的名字
    altNames: ["Wang Jingxin"],                // 名字的其他写法
    title: "Jingxin Wang (Wang Jingxin) — Artist, Berlin",   // 主页在 Google 里显示的标题
    description: "Jingxin Wang (Wang Jingxin, b. 1992) is a Berlin-based artist working across digital imagery, 3D and hybrid material-based installation. Works, biography, CV and contact.",
    jobTitle: "Artist",
    birthYear: "1992", birthPlace: "Shenzhen, China", basedIn: "Berlin, Germany",
    education: ["ÉSAD Pyrénées", "Shenzhen University"],
    award: "Dazed 100 (2022)",
    image: "assets/img/about.webp",            // 人物照片
    shareImage: "assets/og.jpg",               // 分享链接时显示的图（1200×630）
    imageCredit: "Jingxin Wang",               // 图片的作者 / 版权署名（Google 图片搜索里显示）
    creditExclude: [                           // 不是你的图（媒体截图、别人的照片）写在这里，就不会标你的版权
      "assets/img/event/event-15.webp",
      "assets/img/event/event-16.webp",
      "assets/img/event/event-17.webp"
    ],
    profiles: [                                // 确定是你本人的主页（Instagram 等）
      "https://www.instagram.com/wjx_hasnoenglishname/",
      "https://www.wikidata.org/wiki/Q142574277",
      "https://www.dazeddigital.com/projects/article/57620/1/jingxin-wang"
    ]
  },

  /* ---------- 图片云的形状 CLOUD SHAPE ----------
     可选:
       "circle"  圆形        "ellipse" 椭圆      "heart" 心形
       "star"    星形        "spiral"  螺旋      "ring"  圆环
       "logo"    你的燕子 logo（形状定义在 js/logo-shape.js）
       { type: "text",  text: "金光" }                    文字形状
       { type: "svg",   d: "M50 0 L100 100 L0 100 Z",
                        viewBox: [0, 0, 100, 100] }        任意 SVG 路径
       { type: "image", src: "assets/shape.png" }         黑白剪影图片（黑色=图片区域）
         ⚠ image 模式需要在网站服务器上运行（GitHub Pages 可以），直接双击打开本地文件不行。 */
  shape: "logo",

  tiles: 200,         // 云里图片的最少数量。每个项目页里的每张图都会至少出现一次；
                      // 图片比这个数字多时，会自动全部显示
  cloudUseCovers: false,  // 是否把封面图（Works 页的白边图）也放进云里

  /* 主页的「岛屿」：中间是 LOGO 形状的云，周围是几个随机形状的小岛（图片随机混合），
     围在 LOGO 旁边，滚轮 / 双指缩小到最小才能看到全貌。每次打开网页，岛的形状和位置都会随机变化。
     islands: false = 回到一个大 LOGO 云（上面的 tiles 数量会生效） */
  islands: {
    logoTiles: 130,      // LOGO 云里的图片数量（从所有图片里随机抽）
    zoomOut: 0.5,        // 最多能缩小多少：1 = 缩到能看到全貌，0.5 = 只能缩一半
    zoomOutPhone: 1 / 3, // 手机上最多能缩小多少（同上）
    mixed: true,         // true = 图片随机混在各个岛上；false = 每个分类（Art、Music…）一个岛
    islands: 4,          // 大岛的数量（mixed: true 时）
    logoFill: 0.85,      // LOGO 云的密度，小 = 更稀疏
    islandArea: [1 / 5, 1 / 3],  // 大岛的面积 = LOGO 云（看起来的范围）的 1/5 到 1/3（图片多的岛更大）
    fill: 0.7,           // 岛上图片的密度，小 = 更稀疏
    gap: 2,              // 岛与岛、岛与 LOGO 之间的空隙，大 = 离得更远
    smallIslands: 3,     // 没有主题的小岛数量（随机混合的图片）
    smallSize: [6, 14],  // 每个小岛的图片数量范围
    smallArea: [1 / 14, 1 / 9],  // 小岛的面积（相对 LOGO 云）
    labels: false        // true = 在岛上方显示分类名字（只在 mixed: false 时有用）
  },

  /* LOGO 云和岛屿背后的灰色等高线层：图片越密的地方叠的层越多，离得近的区域会融合在一起。
     contours: false = 关掉 */
  contours: {
    color: "#8c8c8c",    // 灰色
    opacity: 0.09,       // 每一层的透明度（层叠起来中间会更深）
    levels: [0.25, 0.8, 1.8, 3.2, 5],  // 每一层的位置：数字越多层越多；第一个数字越小，外圈越大、越容易融合
    spread: 1.1,         // 每张图向外扩散的范围，大 = 外圈更宽、更容易连成一片
    lines: 0.6           // 每层边缘的线条深浅，0 = 没有线
  },

  /* 云里每张图的重要程度（大小）：2 = 大、3 = 最大（会放在形状中间较粗的位置），0.5 = 小
     最简单的做法：用 python serve.py 打开网站，进入 index.html?edit ，点图片切换大小，再点「保存」。
     保存的结果在 js/cloud-settings.js（下面这段可以留空）。
     也可以让一个项目的所有图都变大：在 PROJECTS 里的项目加 cloudSize: 1.5 */
  cloudSizes: {
    // "assets/img/event/event-01.webp": 2,
  },

  /* 不在云里显示的图片（项目页里还在）。在 index.html?edit 里用「删除 / 恢复」点选，再点「保存」
     （保存到 js/cloud-settings.js；这里也可以手动加） */
  cloudHidden: [
    // "assets/img/event/event-02.webp",
  ],
  tileSize: 1,        // 图片整体大小倍数，1 = 自动
  sizeVariety: 1,     // 大小差异，0 = 都一样大，1 = 正常，1.5 = 差异更大
  rotate: 0,          // 每张图随机倾斜角度（度），0 = 不倾斜，例如 6 = 拼贴感
  /* 轻盈感：false = 所有图片完全不透明
     min:       最淡的图片透明度（0–1，越小越轻），重要的图（大小 2、3）始终完全清晰
     breathe:   每张图慢慢“呼吸”变淡的幅度（0 = 不变）
     spotlight: 鼠标周围变清晰的范围（像素，0 = 关闭） */
  airy: { min: 0.35, breathe: 0.25, spotlight: 260 },
  /* 主页背景的蚂蚁窝：蚂蚁沿着 assets/ants 里的地图通道随机爬动。改成 ants: false 关闭
     count: 蚂蚁数量   groups: 排队爬的比例（0 = 都单独爬，1 = 都排队）   size: 蚂蚁长度（像素）
     speed: 速度倍数   map: 是否显示地图线条   mapOpacity: 地图线条深浅   scale: 地图大小（1 = 和屏幕一样高）
     opacity: 蚂蚁深浅 */
  /* mode: "code" = 代码生成的蚂蚁，"gif" = 用你的 Frontpage_bg.gif（已转成 assets/ants/ants.mp4，只有 0.4 MB）
     gifOpacity: GIF 模式的深浅。对比两种：打开 index.html?ants=gif 或 ?ants=code，下方会出现切换按钮 */
  ants: { mode: "code", gifOpacity: 1, count: 70, groups: 0.6, size: 9, speed: 1, map: true, mapOpacity: 0.35, scale: 1, opacity: 0.8,
          depth: 0.45 },  // 视差缩放：滚轮放大时背景跟着放大的程度，0 = 背景不动，1 = 和图片云一样，0.45 = 像在更远处

  /* Works 页面背景的蚂蚁（没有地图）：从屏幕边缘爬进来，沿随机路线爬过去，再爬出屏幕。改成 worksAnts: false 关闭
     设置和上面的 ants 一样：count 数量、groups 排队比例、size 大小、speed 速度、opacity 深浅
     lineLength: 每条队伍的蚂蚁数 [最少, 最多] */
  worksAnts: { count: 150, groups: 0.8, lineLength: [12, 30], size: 9, speed: 1, opacity: 0.7 },
  aboutAnts: { count: 150, groups: 0.8, lineLength: [12, 30], size: 9, speed: 1, opacity: 0.7 },   // About 页面，同上
  drift: 6,           // 漂浮幅度（像素）
  parallax: 36,       // 鼠标视差强度（像素）

  /* 鼠标滚轮缩放：min = 最小缩放（缩小），max = 最大缩放（放大）
     放大后可以按住鼠标拖动，双击空白处恢复原样。enabled: false 关闭缩放 */
  zoom: { enabled: true, min: 0.6, max: 4 },

  /* 鼠标停在一张图上不动 → 自动放大到这张图；一动鼠标就缩回去
     delay: 停留多久开始放大（毫秒，1000 = 1 秒）  fill: 放大后图片占屏幕的比例（0.6 = 60%）
     改成 hoverZoom: false 关闭 */
  hoverZoom: { delay: 1000, fill: 0.3 },

  /* 右下角形状切换按钮（适合展示 / 测试，正式上线可以设为 false） */
  showShapeSwitcher: true,
  shapeOptions: ["logo", "circle", "spiral", "heart", "ring", { type: "text", text: "金光" }],

  theme: {
    bg: "#ffffff",       // background for Works, About and project pages
    homeBg: "#e9e9e9",   // homepage background (leave out to use bg)
    fg: "#111111",
    muted: "#8c8c8c",
    accent: "#111111"
  },

  /* About 页面（about.html），文字来自 WordPress 的 About 页面（用 \n\n 分段） */
  about: {
    photo: "assets/img/about.webp",
    text: "Jingxin Wang (b. 1992) is a Berlin-based transnational artist working across digital imagery and hybrid material-based installation.\n\nHer work investigates how species and environments can be deconstructed, reconfigured and imagined beyond existing boundaries.\n\nShe is also credited as Wang Jingxin, following Chinese name order.",
    links: [
      { label: "Instagram", url: "https://www.instagram.com/wjx_hasnoenglishname/" },
      { label: "Email", text: "contact@wangjingxin.online", url: "mailto:contact@wangjingxin.online" },
      { label: "CV", url: "assets/cv/JingxinWang_ArtistCV.pdf", download: true }   // 点击直接下载 PDF
    ],
    /* 媒体报道（显示在 About 页面最下面；不想显示就把整段 press 删掉） */
    press: [
      { year: 2023, outlet: "NewLife", title: "Visualizing the Subconscious: A Conversation with Digital Artist Jingxin Wang", url: "https://www.newlife.io/research/visualizing-the-subconscious-a-conversation-with-digital-artist-jingxin-wang" },
      { year: 2023, outlet: "NTS Radio", title: "SVBKVLT w/ Jingxin & Horse.Summoner", url: "https://www.nts.live/shows/svbkvlt/episodes/svbkvlt-9th-march-2023" },
      { year: 2022, outlet: "Dazed", title: "Dazed 100", url: "https://www.dazeddigital.com/projects/article/57620/1/jingxin-wang" },
      { year: 2022, outlet: "Metal Magazine", title: "Interview", url: "https://metalmagazine.eu/en/post/interview/jingxin-wang" },
      { year: 2022, outlet: "AQNB", title: "Migration artwork", url: "https://www.aqnb.com/2022/01/18/see-you-on-the-server-aqnb-announces-a-temporary-hiatus-to-work-on-a-10-year-anthology-while-migrating-away-from-instagram-onto-discord/" },
      { year: 2021, outlet: "Hypebae China", title: "Interview", url: "https://mp.weixin.qq.com/s/cnxTJfHESGUsyamQEnqA-w" },
      { year: 2021, outlet: "Coeval Magazine", title: "Interview", url: "https://www.coeval-magazine.com/coeval/wjx" },
      { year: 2021, outlet: "FACT", title: "Prettybwoy “Tayutau”", url: "https://www.factmag.com/2021/08/19/prettybwoy-taytau/" },
      { year: 2021, outlet: "FACT", title: "Yen Tech “Extinction Game”", url: "https://www.factmag.com/2021/06/04/yen-tech-jingxin-wang-extinction-game/" }
    ]
  }
};

/* =========================================================
   项目 PROJECTS
   每个项目:
     id          项目的英文 id（唯一，不要空格）
     slug        网址里的名字，例如 "techno-domestication" → techno-domestication.html（定了以后不要改）
     title       标题
     year        年份
     category    分类（顶部菜单会自动生成）
     cover       封面图（云里显示）
     images      项目页里的图片（也会被用来填充云）
     video       可选，YouTube / Vimeo 的 embed 链接
     description 介绍文字（可以多段，用 \n\n 分段）
     credits     可选，[["导演", "名字"], ...]
     link        可选！如果填了外部网址（例如以后 WordPress 的页面），点击会直接跳过去
   图片放在 website/assets/img/ 里。
   下面的标题、年份、文字都是占位，换成你自己的。
   ========================================================= */
const img = (name) => `assets/img/${name}.webp`;
const wio = (n) => `assets/img/works-in-orbit/wio-${n}.webp`;
const vid = (n) => `assets/img/works-in-orbit/wio-${n}.mp4`;

window.PROJECTS = [
  /* 这个项目用 blocks（内容块）来排版，内容来自 WordPress 的 Works In Orbit 页面。
     其他项目也可以照着这样写。可用的块:
       { type: "text",  html: "..." }                       文字（可用 <strong> <em> <br>）
       { type: "images", items: [...], crop: "square" }      一行多张图，自动等高排列；crop 可选
       { type: "image", src: "...", width: 700, caption: "..." }  单张图，可限制宽度、加说明
       { type: "quote", html: "..." }                       引用（左边一条线）
       { type: "pullquote", html: "..." }                   居中的大引用
       { type: "heading", html: "..." }                     小标题
       { type: "slideshow", items: [...] }                  幻灯片（左右箭头 / 滑动切换）
       { type: "compare", before: "...", after: "..." }     前后对比滑块
       { type: "video", src: "YouTube/Vimeo embed 链接", caption: "..." }
       { type: "link", href: "...", html: "..." }           居中的链接
       { type: "columns", cols: [{ basis: 50, blocks: [...] }, ...] }  左右分栏
       { type: "divider" }  分隔线      { type: "spacer", height: 80 }  空白
     图片也可以是 .mp4（会自动循环静音播放，像 GIF 一样）
     其他 7 个项目的内容在 js/content.js 里，写法一样。 */
  {
    id: "work-in-orbit", slug: "works-in-orbit",
    title: "Works In Orbit", subtitle: "Virtual to Physical Explorations",
    year: 2025,
    category: "Art",
    cover: img("workinorbit"),
    images: [wio("01"), wio("02"), wio("03"), wio("04"), wio("13"), wio("14"), wio("17"), wio("18"), wio("19")],
    blocks: [
      { type: "text", html: "After several years of working within the digital visual field, my fascination with the transition from conceptual imagery to tangible form has only deepened. My explorations extend beyond the screen or printed matter, moving toward more spatial and material expressions through <strong>Additive Manufacturing</strong>." },
      { type: "images", crop: "square", items: [wio("01"), wio("02")] },
      { type: "images", crop: "square", items: [wio("03"), wio("04")] },
      { type: "text", html: "Although this technology has existed for decades, its aesthetic potential has often been overlooked, frequently applied in limited or utilitarian ways. In recent years, however, it has begun to find resonance within art and fashion, with increasing precision and versatility. For an artist skilled in 3D modelling, it offers an ideal bridge from concept to prototype, enabling iterative processes that expand the possibilities of visual imagination." },
      { type: "images", items: [vid("05"), vid("06")] },
      { type: "text", html: "Experimenting with the surface representation of 3D prints is also an enjoyable aspect of the artistic practice. It involves knowledge of photography and explores the interplay of different materials under the lens." },
      { type: "image", src: wio("07"), width: 700, caption: "<em>Photograph of the artwork, a collaboration with SVBKVLT x UNSOUND</em>" },
      { type: "text", html: "The surface of a 3D print is never singular; it exists both as a material skin and as an optical event. Under the lens, layers, gloss, and textures are not merely recorded but re-generated, producing a second “print” through light and perspective. Thus, photography does not document the surface but extends it, transforming the printed object into a site where matter and image collide, where technology continuously rewrites its own skin." },
      { type: "images", items: [vid("08"), vid("09")] },
      { type: "quote", html: "The process of my additive manufacturing practice unfolds in several key phases:<br>– <strong>Conceptualization</strong>: developing the artistic vision through brainstorming and reference gathering<br>– <strong>3D Modelling</strong>: constructing digital forms within specialized software<br>– <strong>Fabrication</strong>: translating models into physical objects through the print process<br>– <strong>Refinement</strong>: polishing, adjusting, and enhancing the surface qualities<br>– <strong>Presentation</strong>: documenting the work and situating it within its final artistic context" },
      { type: "image", src: wio("10") },
      { type: "images", items: [wio("11"), wio("12")] },
      { type: "images", items: [wio("13"), wio("14")] },
      { type: "text", html: "In my attempts to realize visual concepts through 3D printing, I have encountered both challenges and revelations that continue to shape my practice. Unlike working solely for digital renderings, creating a printable model demands a different kind of precision: every element must be conceived with the physical process in mind. Details that could once be disguised through perspective in virtual space now require exact alignment and structural coherence in the material world." },
      { type: "images", items: [vid("15"), vid("16")] },
      { type: "images", items: [wio("17"), wio("18"), wio("19")] },
      { type: "text", html: "The process inevitably involves many manual interventions, expanding my practice from the confines of a desk-bound digital environment to a larger, more physical workspace. This shift opens unexpected forms of artistic productivity, where chance, tactility, and material resistance become integral to the creative process." },
      { type: "image", src: vid("20"), width: 500 },
      { type: "pullquote", html: "It’s an exploration of how digital and virtual visual ideas travel through space, evolving into tangible forms. Through additive manufacturing and experimental processes, these works transform ephemeral concepts into physical installations, orbiting between imagination and reality, questioning the boundary of materiality and perception." }
    ]
  },
  { id: "techno", slug: "techno-domestication", title: "Techno Domestication", subtitle: "Posthumanism & Additive Manufacturing", year: 2025, category: "Art", cover: img("techno"),
    images: ["assets/img/techno/techno-01.webp", "assets/img/techno/techno-02.webp", "assets/img/techno/techno-03.webp", "assets/img/techno/techno-04.webp", "assets/img/techno/techno-05.webp", "assets/img/techno/techno-06.webp", "assets/img/techno/techno-07.webp", "assets/img/techno/techno-08.webp", "assets/img/techno/techno-09.webp", "assets/img/techno/techno-10.webp", img("techdom-1-1-take4"), img("techdom-1-2-take2"), img("techdom-2-take1"), img("techdom-3-take2-copy"), img("techdom-concept-take1")] },
  { id: "public-art", slug: "public-art", title: "Public Art", subtitle: "“Grit” w/ MODE Festival", year: 2025, category: "Art", cover: img("publicart"),
    images: ["assets/img/public-art/public-art-01.webp", "assets/img/public-art/public-art-02.webp", "assets/img/public-art/public-art-03.webp", "assets/img/public-art/public-art-04.webp", "assets/img/public-art/public-art-05.webp", "assets/img/public-art/public-art-06.webp", "assets/img/public-art/public-art-07.webp", "assets/img/public-art/public-art-08.webp", "assets/img/public-art/public-art-09.webp", "assets/img/public-art/public-art-10.webp"] },
  { id: "event", slug: "event-visuals", title: "Event Visuals", subtitle: "Event visuals w/ Soft Centre, Asymmetry, Creamcake etc.", year: 2025, category: "Event", cover: img("event"),
    images: ["assets/img/event/event-01.webp", "assets/img/event/event-02.webp", "assets/img/event/event-03.webp", "assets/img/event/event-04.webp", "assets/img/event/event-06.webp", "assets/img/event/event-07.webp", "assets/img/event/event-08.webp", "assets/img/event/event-11.webp", "assets/img/event/event-12.webp", "assets/img/event/event-13.webp"] },
  { id: "club", slug: "club-visuals", title: "Club Visuals", subtitle: "From Shanghai to Elsewhere", year: 2025, category: "Music", cover: img("club"),
    images: ["assets/img/club/club-01.webp", "assets/img/club/club-02.webp", "assets/img/club/club-03.webp", "assets/img/club/club-04.webp", "assets/img/club/club-05.webp", "assets/img/club/club-06.webp", "assets/img/club/club-08.webp", "assets/img/club/club-10.webp", "assets/img/club/club-11.webp", "assets/img/club/club-12.webp"] },
  { id: "music", slug: "music-visuals", title: "Music Visuals", subtitle: "Across Scenes", year: 2025, category: "Music", cover: img("music"),
    images: ["assets/img/music/music-01.webp", "assets/img/music/music-02.webp", "assets/img/music/music-03.webp", "assets/img/music/music-04.webp", "assets/img/music/music-05.webp", "assets/img/music/music-06.webp", "assets/img/music/music-08.webp", "assets/img/music/music-09.webp", "assets/img/music/music-10.webp", "assets/img/music/music-11.webp"] },
  { id: "chronicle", slug: "chronicle-of-becoming", title: "Chronicle of Becoming", subtitle: "Evolving Mythologies", year: 2025, category: "Art", cover: img("chronicle"),
    images: ["assets/img/chronicle/chronicle-01.webp", "assets/img/chronicle/chronicle-02.webp", "assets/img/chronicle/chronicle-03.webp", "assets/img/chronicle/chronicle-04.webp", "assets/img/chronicle/chronicle-05.webp", "assets/img/chronicle/chronicle-06.webp", "assets/img/chronicle/chronicle-07.webp", "assets/img/chronicle/chronicle-09.webp", "assets/img/chronicle/chronicle-10.webp", "assets/img/chronicle/chronicle-11.webp"] },
  { id: "fashion", slug: "fashion-collaborations", title: "Fashion Collaborations", year: 2025, category: "Fashion", cover: img("fashion"),
    images: ["assets/img/fashion/fashion-01.webp", "assets/img/fashion/fashion-02.webp", "assets/img/fashion/fashion-03.webp", "assets/img/fashion/fashion-04.webp", "assets/img/fashion/fashion-05.webp", "assets/img/fashion/fashion-06.webp", "assets/img/fashion/fashion-07.webp", "assets/img/fashion/fashion-08.webp", "assets/img/fashion/fashion-09.webp", "assets/img/fashion/fashion-10.webp"] }
];
