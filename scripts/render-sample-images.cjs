// Rasterize the bundled text placeholders once; uploaded originals never pass through this renderer.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require(process.env.PLAYWRIGHT_MODULE || '/Users/lyc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }
const root = path.resolve(__dirname, '..');
const samples = vm.runInNewContext(fs.readFileSync(path.join(root, 'classics.js'), 'utf8') + '\nclassicSamples;');
const headings = {w1:'归途',w2:'夏夜',w3:'人间片段',w4:'告别',w5:'月下',w6:'旧事',w7:'海岛'};
(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  try {
    const page = await browser.newPage();
    const destination = path.join(root,'assets/samples');
    fs.mkdirSync(destination,{recursive:true});
    for (const [id,items] of Object.entries(samples)) for (let index=0;index<items.length;index++) {
      const data = await page.evaluate(async ({text,heading}) => {
        await document.fonts.ready;
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
        const width=960,padding=78,font=27,lineHeight=49,lines=[];
        ctx.font=`${font}px "Songti SC","Noto Serif CJK SC",serif`;
        for(const paragraph of text.split('\n')){
          let row='';for(const ch of paragraph){if(ctx.measureText(row+ch).width>width-2*padding){lines.push(row);row=ch}else row+=ch}lines.push(row);lines.push('');
        }
        canvas.width=width;canvas.height=Math.max(700,400+lines.length*lineHeight);
        ctx.fillStyle='#faf8f1';ctx.fillRect(0,0,width,canvas.height);
        ctx.fillStyle='#dfe7e8';ctx.beginPath();ctx.ellipse(480,180,310,32,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#e8ece9';ctx.beginPath();ctx.arc(680,87,42,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#71909a';ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(335,165);ctx.quadraticCurveTo(480,195,615,162);ctx.quadraticCurveTo(480,236,335,165);ctx.stroke();
        ctx.beginPath();ctx.moveTo(440,177);ctx.lineTo(440,105);ctx.lineTo(530,105);ctx.quadraticCurveTo(555,135,545,175);ctx.stroke();
        for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(456+i*16,110);ctx.lineTo(456+i*16,176);ctx.stroke()}
        ctx.fillStyle='#536e79';ctx.font='44px "Songti SC",serif';ctx.textAlign='center';ctx.fillText(heading,480,300);
        ctx.textAlign='left';ctx.fillStyle='#444';ctx.font=`${font}px "Songti SC","Noto Serif CJK SC",serif`;
        lines.forEach((line,i)=>ctx.fillText(line,padding,390+i*lineHeight));
        return canvas.toDataURL('image/webp',0.86).split(',')[1];
      },{text:items[index].text,heading:headings[id]||'例文'});
      fs.writeFileSync(path.join(destination,`${id}-${index}.webp`),Buffer.from(data,'base64'));
    }
    console.log('Rendered',Object.values(samples).reduce((sum,items)=>sum+items.length,0),'long-image placeholders.');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
