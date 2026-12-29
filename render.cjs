'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const QRCode = require('qrcode');

const root = __dirname;
const out = path.resolve(process.argv[3] || 'dist');
const config = JSON.parse(fs.readFileSync(process.argv[2] || path.join(root,'campaign.json'), 'utf8'));
const read = file => fs.readFileSync(path.join(root, file));
function image(file) {
  const type = file.endsWith('.jpg') ? 'jpeg' : path.extname(file).slice(1);
  return 'data:image/' + type + ';base64,' + read(file).toString('base64');
}
function esc(t) {
  if (typeof t !== 'string' || !t.trim()) throw Error('请检查缺失或空白的文案字段');
  return t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
function link(value) {
  const target = new URL(value);
  if (target.protocol !== 'https:' || target.username || target.password) throw Error('请填写无凭据的 HTTPS 链接');
  return target.href;
}
function highlight(title, key) {
  const i = title.indexOf(key);
  if (i < 0) throw Error('强调词须包含在标题内：' + title);
  return esc(title).replace(esc(key), match => '<em>' + match + '</em>');
}
const firefly=(extra='')=>`<svg viewBox="0 0 72 72" ${extra} xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(35 36 36)">
<path d="M32 24 Q29 14 23 14 M39 24 Q44 13 50 14" fill="none" stroke="#673921" stroke-linecap="round" stroke-width="2"/>
<g fill="#ffcc61" opacity=".18"><circle cx="36" cy="49" r="22"/><circle cx="36" cy="49" r="16"/></g>
<path d="M31 28 Q11 21 6 32 T15 43 Q26 40 32 31M41 28Q61 21 66 32T57 43Q46 40 40 31" fill="#ffedb1" stroke="#976136" stroke-width="2.2"/>
<path d="M30 30 L10 36 M42 30 L62 36" fill="none" stroke="#c08847" stroke-width="1.6"/>
<path d="M30 35 C22 55 36 61 36 61 C36 61 50 55 42 35Z" fill="#f8b327" stroke="#92431b" stroke-width="1.8"/>
<path d="M32 48 Q32 53 36 55" stroke="#fffda7" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M29 41 Q35 43 43 41 Q47 27 36 26 Q26 27 29 41" fill="#533321"/><circle cx="36" cy="24" r="6.8" fill="#533321"/>
</g></svg>`;
const flight=`<svg class="flight" viewBox="0 0 246 190" fill="none"><path d="M234 160C181 163 152 120 169 88C183 62 201 91 174 104C139 122 104 75 135 44" stroke="#c38337" stroke-width="2.3" stroke-dasharray="5 8" stroke-linecap="round"/><circle cx="138" cy="39" r="6.8" fill="#efa829"/><path fill="#d8841c" d="M205 31Q205 47 218 49Q205 51 205 67Q203 51 191 49Q204 47 205 31" /><circle cx="114" cy="114" r="5" fill="#ffc955"/></svg>`;

async function build() {
  const {cover, schedule:s, overview:o, guide:g, tasks, qr} = config;
  if (tasks.length !== 6 || g.steps.length !== 3 || qr.lines.length !== 2)
    throw Error('模板需要六项任务、三个申请步骤和两行二维码说明');
  const web = esc(link(config.communityUrl));
  const partner = esc(link(config.partnerUrl));
  const target = link(qr.url);
  const code = await QRCode.toDataURL(target, {margin:4, scale:12,
    errorCorrectionLevel:'M', color:{dark:'#183e35', light:'#fff8e9'}});
  const head = `<header>
    <a href="${web}" class="brand"><i><img src="${image('xxb.png')}" alt=""></i>${esc(config.community)}</a>
    <span class="times">×</span>
    <a href="${partner}"><img class="gcc" alt="${esc(config.partner)}" src="${image('gcc.webp')}"></a>
    <div class="plan">${firefly()}${esc(config.program)}</div></header>`;
  function footer([title,note]) {
    return `<footer><img class="mascot" src="${image('mascot.png')}" alt="">
      <div class="fmsg"><b>${esc(title)}</b><p>${esc(note)}</p></div>
      <a href="${esc(target)}"><span>${qr.lines.map(esc).join('<br>')}</span>
      <img class="qr" src="${code}" alt="二维码"></a></footer>`;
  }
  const photo = (id,position='full') =>
    `<figure class="photo ${position}"><img src="${image(id+'.jpg')}" alt=""></figure>`;
  const kicker = item => `<div class="kicker"><b>${esc(config.project)}</b><i>/</i>${esc(item)}</div>`;
  const title = v => `<h1 class="title">${highlight(v.title,v.emphasis)}</h1>`;
  const campaign = head + kicker(cover.kicker) + title(cover) + flight + photo('main');
  const grid = expanded => '<div class="grid">' + tasks.map(v =>
    `<div class="it"><i>${esc(v.n)}</i>${expanded ?
      '<b>'+esc(v.tiny)+'</b><p>'+esc(v.note)+'</p>' : esc(v.tiny)}</div>`).join('') + '</div>';
  const hours = '每周 '+esc(s.hours)+' 小时';
  const short = `<section class="page cover">${campaign}
    <div class="below"><div class="pick"><strong>${esc(cover.invite)}</strong>
    <span>实践 ${esc(s.weeks)} 周 · ${hours}</span></div>${grid(false)}</div>
    ${footer(cover.footer)}</section>`;
  const long = `<section class="page long">${campaign}
    <p class="longintro"><strong>${esc(config.community)}</strong>${o.intro.map(esc).join('<br>')}</p>
    <div class="strip"><div><b>6<small>个</small></b><span>实践方向</span></div>
    <div><b>${esc(s.weeks)}<small>周</small></b><span>${esc(s.coaching)}</span></div>
    <div><b>${esc(s.hours)}<small>小时</small></b><span>每周预计投入</span></div>
    <div><b>${esc(s.date)}</b><span>${esc(s.dateLabel)}</span></div></div>
    <div class="longgrid"><div class="pick"><strong>${esc(o.heading)}</strong>
    <span>${esc(s.review)}</span></div>${grid(true)}</div>${footer(o.footer)}</section>`;
  const taskPages = tasks.map((v,i) => `<section class="page task">${head}${kicker(v.name)}
    <div class="smallindex">${esc(v.n)}</div>
    <h1 class="title">${highlight(v.lead,v.key)}</h1>
    ${photo(['12','34','56'][Math.floor(i/2)], i%2 ? 'bottom':'top')}
    <div class="below"><h2 class="question">${esc(v.question)}</h2><p class="action">${esc(v.act)}</p>
    <div class="traits"><strong>你的作品</strong><span>${esc(v.out)}</span>
    <strong>适合谁</strong><span>${esc(v.fit)}</span></div></div>
    ${footer([s.weeks+' 周实践 · 每周 '+s.hours+' 小时',config.taskNote])}</section>`);
  const last = `<section class="page guide">${head}${kicker(g.kicker)}${title(g)}${flight}${photo('end')}
    <div class="guidebody"><h2>${esc(g.audience)}</h2>
    <div class="steps">${g.steps.map(([k,v]) => '<strong>'+esc(k)+'</strong><p>'+esc(v)+'</p>').join('')}</div>
    <p class="reminder">${esc(g.reminder)}</p></div>${footer(g.footer)}</section>`;
  return `<!doctype html><html lang="zh-Hans"><meta charset="utf-8">
    <meta name="viewport" content="width=1080"><title>${esc(config.community)} × ${esc(config.partner)}｜${esc(config.program)}</title>
    <style>${read('poster.css').toString('utf8')}</style>
    <body><main>${[short,...taskPages,last,long].join('\n')}</main></body></html>`;
}

async function render() {
  const html = await build();
  fs.mkdirSync(out,{recursive:true});
  const src = path.join(out,'posters.html');
  fs.writeFileSync(src,html);
  const options = process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} :
    fs.existsSync(chromium.executablePath()) ? {} : {channel:'chrome'};
  const browser = await chromium.launch({...options, headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1.5});
    await page.goto(pathToFileURL(src).href);
    await page.evaluate(()=>document.fonts.ready);
    const problems = await page.evaluate(()=>{
      const issues=[];
      for(const [i,p] of Array.from(document.querySelectorAll('section.page')).entries()) {
        const box = s=>p.querySelector(s)?.getBoundingClientRect();
        const error = name=>issues.push('第 '+(i+1)+' 张 '+name);
        if([...p.querySelectorAll('img')].some(img=>!img.naturalWidth)) error('图片加载失败');
        const body = box('.below, .guidebody, .longgrid');
        if(body.bottom > box('footer').top) error('正文超出页脚');
        if(box('.fmsg').right > box('footer a').left-4) error('页脚与二维码重叠');
        if(box('.longintro')?.bottom > box('.strip')?.top) error('简介过长');
        if(box('.smallindex') && box('.title').width){
          const range=document.createRange();
          range.selectNodeContents(p.querySelector('.title'));
          if(range.getBoundingClientRect().right > box('.smallindex').left-8) error('标题与编号重叠');
        }
        for(const n of p.querySelectorAll('header,.title,.it,.it p,.kicker,.traits span,.question,.longintro,.strip,.pick,.fmsg,footer')) {
          if(n.scrollWidth > n.clientWidth+2) error('文字过长 '+n.innerText.slice(0,16));
        }
      }
      return issues;
    });
    if(problems.length) throw Error(problems.join('\n')+'\n请修改文案后重试，可打开 posters.html 预览。');
    for(let i=0;i<9;i++) {
      const file = i===8 ? 'overview.png' : ('0'+i+'.png');
      await page.locator('section.page').nth(i).screenshot({path:path.join(out,file), timeout:60000});
    }
    await page.locator('.long').evaluate(el=>el.remove());
    await page.pdf({path:path.join(out,'carousel.pdf'),preferCSSPageSize:true,printBackground:true});
    console.log('已导出 9 张 PNG、8 页 PDF 和离线 HTML 至',out);
  } finally { await browser.close(); }
}
render().catch(e=>{console.error(e.message);process.exitCode=1;});

