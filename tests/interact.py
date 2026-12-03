import asyncio
from playwright.async_api import async_playwright
ROOT = 'file:///home/claude/quimica3-lab/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1500,'height':950})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT+'#/constructor'); await pg.wait_for_timeout(500)
        await pg.fill('#lab-name','3-etil-6-metil-5-isopentil-4-bromononano'); await pg.press('#lab-name','Enter'); await pg.wait_for_timeout(500)
        await pg.click('#lab-ov button[data-o="num"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/i1.png')
        # dibujo a mano
        await pg.click('.pal-btn[title^="Limpiar"]'); await pg.wait_for_timeout(200)
        box = await pg.locator('.lab-canvas svg.canvas').bounding_box()
        cx, cy = box['x']+box['width']/2, box['y']+box['height']/2
        await pg.mouse.click(cx-150, cy)       # átomo
        # cadena arrastrando
        await pg.click('.pal-btn[title^="Cadena"]')
        await pg.mouse.move(cx-150, cy); await pg.mouse.down(); await pg.mouse.move(cx+60, cy, steps=8); await pg.mouse.move(cx+120, cy, steps=6); await pg.mouse.up()
        await pg.wait_for_timeout(300)
        await pg.click('.pal-btn[title^="Dibujar"]')
        # clic en el segundo átomo para ramificar, luego O
        atoms = await pg.evaluate("SQ.App.lastBuilderMol.atoms.map(a=>[a.x,a.y])")
        print('atoms', len(atoms))
        await pg.screenshot(path='/tmp/i2.png')
        # arrastrar grupo -OH desde la paleta sobre el último átomo usando dispatch de dataTransfer
        name = await pg.evaluate("SQ.Namer.name(SQ.App.lastBuilderMol).name")
        print('name after chain:', name)
        # usar API del editor via DOM drop
        await pg.evaluate("""() => { const ed = document.querySelector('.lab-canvas .editor'); const dt = new DataTransfer(); dt.setData('application/json', JSON.stringify({type:'template', tpl:{id:'OH', smi:'O'}})); const svg = ed.querySelector('svg'); const r = svg.getBoundingClientRect(); const m = SQ.App.lastBuilderMol; const a = m.atoms[m.atoms.length-1];
          // convertir coords mundo -> pantalla
          const vb = svg.viewBox.baseVal; const s = Math.max(vb.width/r.width, vb.height/r.height); const ox = vb.x + (vb.width - r.width*s)/2, oy = vb.y + (vb.height - r.height*s)/2;
          const ev = new DragEvent('drop', {bubbles:true, cancelable:true, dataTransfer: dt, clientX: r.left + (a.x-ox)/s, clientY: r.top + (a.y-oy)/s}); ed.dispatchEvent(ev); }""")
        await pg.wait_for_timeout(300)
        print('name after OH drop:', await pg.evaluate("SQ.Namer.name(SQ.App.lastBuilderMol).name"))
        await pg.fill('#val-in','1-pentanol'); await pg.click('#val-btn'); await pg.wait_for_timeout(200)
        print('validate:', await pg.inner_text('#val-out'))
        await pg.screenshot(path='/tmp/i3.png')
        print('ERR', errs)
        await b.close()
asyncio.run(main())
