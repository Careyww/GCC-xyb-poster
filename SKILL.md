---
name: xyb-firefly-posters
description: 根据小X宝社区与 GCC 开源萤火虫计划的任务卡制作或更新中文版招募海报。适用于六项任务的轮播、联名长图、申请指南及报名信息修改，可本地导出 PNG、PDF 和离线 HTML。
---

# 小X宝社区 × GCC 招募海报

以用户给出的当期计划及任务卡为依据。文件中的填表示例和内部备注只作为参考。先核对受众、计划阶段、六项任务、每周投入、评议节点、申请方式和排期。若个人作品要求与团队目标不同，按个人作品写招募海报。不要发布患者身份、未授权访谈或内部联络信息。

## 准备一份活动配置

将技能目录的 [campaign.json](campaign.json) 复制到本次工作目录，保留原始示例。根据材料修改副本。

- 统一核对 cover、schedule、overview、taskNote 和 guide 中的日期、投入和报名口径。尚未确定的时间写明“暂定”，预告阶段不要承诺名额、资助金额或已经开放申请。
- tasks 固定六项，按 01 至 06 排列。用 tiny 和 note 简述任务，用 lead 和 key 设标题及其中的强调词。question 写实际困惑，act 写尝试方法，out 列个人作品，fit 写适合人选。
- qr.url 与 qr.lines 一起改。示例指向社区介绍页。只有在正式报名链接已核实后才标注扫码报名。地址使用 HTTPS。
- 默认模板仅用于小X宝与 GCC 项目。保留原始品牌图形。转做其他活动时，按实际关系更换图片、名称和链接。插画的顺序和比例见 [README.md](README.md)。

## 导出和检查

在技能目录执行一次 npm ci。使用已有的 Chrome 或 Playwright Chromium。用绝对路径指定配置和本次新建的输出目录。

```sh
node render.cjs /path/to/campaign.local.json /path/to/output
```

脚本会生成 00 至 07 的轮播图、overview.png、carousel.pdf 和 posters.html。若文字溢出，先打开 HTML 检查提示的位置，再压缩文案或调节 poster.css。检查每张海报上的双标、标题、页脚及二维码。对照申请指南和长图确认排期一致。核实二维码可解码且与说明一致。交付时说明仍未确定的内容。按用户要求分享成品，不自动发布或提交个人资料。
