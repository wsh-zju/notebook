笔记网站字体文件（本地优先）

在项目根目录运行：
    python3 tools/localize_fonts.py

脚本需要能够访问 Google Fonts、GitHub 和字体 CDN，仅下载一次。
它会下载中文、英文和代码字体，保留分包 CSS 与各字体许可证，
并在全部成功后生成 local-fonts.css。
浏览器此后从本站加载字体，不再访问字体 CDN。
未生成 local-fonts.css 时，仍使用原来的在线字体配置。

猫啃硬笔楷书（MaokenYingBiKaiShuJ）— SIL Open Font License 1.1
官方发布：https://github.com/maoken-fonts/MaokenYingBiKaiShuJ/releases
也可手动将官方 TTF 命名为 MaokenYingBiKaiShuJ.ttf 放入本目录，
并保留原始发布包内的 OFL 许可证文件。
