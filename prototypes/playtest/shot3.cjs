const { chromium } = require(process.argv[2] + '/node_modules/@playwright/test');
(async () => {
  const dir = process.argv[3]; const out = [];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  for (const [w,h,tag] of [[1280,800,'16x10'],[390,844,'9x16']]) {
    const p = await b.newPage({ viewport:{ width:w, height:h } });
    const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
    await p.goto('file://' + dir + '/check-artifact.html', { waitUntil:'networkidle' }); await p.waitForTimeout(2000);
    await p.click('button[data-g="male"]'); await p.waitForTimeout(800);
    await p.click('button[data-o="hx_mass_course"]'); await p.waitForTimeout(500);
    // overlap check: doctor bubble rect vs every menu button rect
    const r = await p.evaluate(() => {
      const rs = ['dBubble','pBubble'].map(i => document.getElementById(i).getBoundingClientRect()); const d = rs[0];
      const hit = [...document.querySelectorAll('#groups button, #opts button')].filter(btn => { const q = btn.getBoundingClientRect(); return !(q.right <= d.left || q.left >= d.right || q.bottom <= d.top || q.top >= d.bottom); }).length;
      const ov = (a,c) => !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom); const hitP = [...document.querySelectorAll('#groups button, #opts button, #logBtn')].filter(btn => ov(btn.getBoundingClientRect(), rs[1])).length; return { hit: hit + hitP + (ov(rs[0], rs[1]) ? 100 : 0), visible: d.height > 0 && rs[1].height > 0 };
    });
    await p.screenshot({ path: `${dir}/fix-bubble-${tag}.png` });
    await p.click('#groups button[data-s="exam"]'); await p.click('button[data-o="ex_palpation"]');
    out.push(`${tag}: bubbleVisible=${r.visible} overlappingButtons=${r.hit} clickAfterBubble=ok errors=${errs.length}`);
    await p.close();
  }
  console.log(out.join('\n')); await b.close();
})().catch(e => { console.error(String(e).slice(0,300)); process.exit(1); });
