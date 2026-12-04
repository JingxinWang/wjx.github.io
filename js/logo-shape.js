/* 燕子 logo 的形状（SVG 路径，画布 1080 × 1080）
   这是根据 logo 图片手工描出来的近似轮廓。
   如果你有 logo 的 .svg 文件：用文本编辑器打开，把 <path d="..."> 里的内容
   复制到下面的 d，并把 viewBox 改成 svg 文件里的 viewBox 数值即可。 */
window.LOGO_SHAPE = {
  type: "svg",
  viewBox: [150, 210, 720, 730],
  d: [
    // top wing: outer edge from wing tip to neck
    "M200,408 C285,262 525,168 712,298",
    "C724,306 748,306 757,292",
    // head (circle)
    "A47,47 0 1 1 800,331",
    "C784,331 776,346 780,372",
    // right wing: outer edge down to tip
    "C905,552 855,790 658,868",
    // right wing: inner edge back up
    "C790,780 790,602 697,464",
    "C690,452 672,452 662,462",
    // long tail feather
    "C545,582 440,742 349,922",
    "L519,556 L515,552",
    // short tail feather
    "C420,608 296,668 172,725",
    "C320,650 500,510 612,413",
    "C625,402 625,384 610,376",
    // top wing: inner edge back to tip
    "C495,290 300,252 200,408 Z"
  ].join(" ")
};
