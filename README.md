# 小X宝社区 × GCC 开源萤火虫计划

用一份活动配置生成 9 张招募海报。面向社区运营志愿者，覆盖小宇宙播客、小红书与病友群、公益直播、志愿者培训、黑客松传播和开发者社区六个方向。

![招募封面、六项实践任务与申请指南](preview.jpg)

> 示例为招募预告。2027 年排期暂定，二维码打开[小X宝社区介绍](https://www.xiaoyibao.com.cn/sample-page/)。具体报名安排以正式公告为准。

## 使用 OpenSkills

在需要使用技能的项目目录执行以下命令。需要 Git 与 Node.js 20.6 或更高版本。

```sh
npx openskills install Careyww/GCC-xyb-poster
npx openskills read xyb-firefly-posters
```

若希望把技能目录写入项目的 AGENTS.md，可再运行 `npx openskills sync`。安装方式见 [OpenSkills 文档](https://github.com/numman-ali/openskills)。[SKILL.md](SKILL.md) 是智能体读取的入口。

可以这样告诉智能体：

> 请用 xyb-firefly-posters，根据新版任务卡更新六项招募方向。保留小X宝与 GCC 标志，标清暂定排期和二维码用途，输出轮播、长图与 PDF。

## 直接生成图片

无需调用生图服务或提供密钥。使用已有 Google Chrome 或 Playwright Chromium。建议安装简体中文宋体和黑体，macOS 可用系统宋体与苹方，Linux 可用 Noto CJK。

```sh
git clone https://github.com/Careyww/GCC-xyb-poster.git
cd GCC-xyb-poster
npm ci
npm run render
```

如果没有 Chrome，运行 `npx playwright install chromium` 后重试。也可以用环境变量 `CHROME_PATH` 指定浏览器可执行文件。

| 输出到 dist 目录 | 用途 |
| --- | --- |
| 00.png 至 07.png | 封面、六张任务海报、申请指南，1620 × 2160 |
| overview.png | 单张转发的长图，1620 × 2880 |
| carousel.pdf | 8 页轮播合订本，含可点击链接 |
| posters.html | 包含全部图片的离线预览 |

## 更新活动

复制 [campaign.json](campaign.json) 为 campaign.local.json，修改后可用下列命令另存一套图。再次使用相同输出路径会覆盖同名文件。

```sh
node render.cjs campaign.local.json dist/revised
```

- 修改排期时同时检查封面、时间栏、长图页脚和申请指南。更新二维码时同步修改 qr.url 与 qr.lines。
- 模板固定为六项任务，每项标题中的强调词必须原样出现在标题里。脚本会检查常见文字溢出，发布前请人工看图并扫码。
- main.jpg 是封面，end.jpg 是申请指南。12.jpg、34.jpg、56.jpg 各包含上下两张插画，按任务编号取上半幅和下半幅。改图时沿用相同比例。
- 只把已获准公开的文字和素材放入仓库。不要上传原始访谈、病历、私人联系方式或内部评议表。

## 素材说明

小X宝图形与吉祥物来自社区项目素材，GCC 标志来自 [GCC 官网](https://www.gccofficial.org/)。场景插画为 AI 生成的虚构人物。品牌图形及名称归相应权利方，本示例不授予其他活动的联名或背书许可。
