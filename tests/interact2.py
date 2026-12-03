import asyncio
from playwright.async_api import async_playwright
ROOT = 'file:///home/claude/quimica3-lab/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1500,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        # reacciones: hidrohalogenación
        await pg.goto(ROOT+'#/reacciones'); await pg.wait_for_timeout(400)
        await pg.click('.rx-item[data-id="hidrohalogenacion"]'); await pg.wait_for_timeout(200)
        await pg.click('#go'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/r1.png', full_page=True)
        await pg.click('.rx-item[data-id="esterificacion"]'); await pg.wait_for_timeout(200); await pg.click('#go'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/r2.png')
        await pg.click('.rx-item[data-id="polimerizacion"]'); await pg.wait_for_timeout(200); await pg.click('#go'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/r3.png', full_page=True)
        # benceno
        await pg.goto(ROOT+'#/benceno'); await pg.wait_for_timeout(500)
        await pg.locator('.slot').nth(2).click(); await pg.wait_for_timeout(200)
        await pg.locator('.ctx-menu button', has_text='–NO₂').click(); await pg.wait_for_timeout(300)
        await pg.click('#quick [data-k="nitracion"]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/b1.png', full_page=True)
        # gases leyes
        await pg.goto(ROOT+'#/gases'); await pg.wait_for_timeout(300)
        await pg.click('.tab[data-id="leyes"]'); await pg.wait_for_timeout(200)
        await pg.select_option('#pre','3'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/g1.png', full_page=True)
        await pg.click('.tab[data-id="sim"]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/g2.png')
        # disoluciones
        await pg.goto(ROOT+'#/disoluciones'); await pg.wait_for_timeout(300)
        await pg.select_option('#pre','3'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/d1.png')
        # práctica: dibujo
        await pg.goto(ROOT+'#/practica/nomenclatura/dibujar'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/p1.png', full_page=True)
        # usar atajo de nombre con la respuesta correcta
        box = await pg.locator('.mini-canvas svg.canvas').bounding_box()
        await pg.click('.mini-editor .pal-btn[title^="Cadena"]')
        await pg.mouse.move(box['x']+150, box['y']+150); await pg.mouse.down(); await pg.mouse.move(box['x']+400, box['y']+150, steps=10); await pg.mouse.up()
        await pg.wait_for_timeout(200)
        await pg.click('.ex-answer .btn.primary'); await pg.wait_for_timeout(300)
        print('draw feedback:', await pg.inner_text('.ex-feedback .fb-msg'))
        # nombrar
        await pg.goto(ROOT+'#/practica/hidrocarburos/producto'); await pg.wait_for_timeout(900)
        await pg.screenshot(path='/tmp/p2.png', full_page=True)
        await pg.fill('.ex-answer input', 'nada'); await pg.click('.ex-answer .btn.primary'); await pg.wait_for_timeout(800)
        print('name feedback:', await pg.inner_text('.ex-feedback .fb-msg'))
        # examen rápido
        await pg.goto(ROOT+'#/examen'); await pg.wait_for_timeout(300)
        await pg.click('[data-p="rapido"]'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/e1.png', full_page=True)
        for i in range(5):
            ch = pg.locator('.choice')
            if await ch.count(): await ch.first.click()
            else:
                inp = pg.locator('.ex-answer input.input')
                if await inp.count(): await inp.first.fill('1')
            await pg.wait_for_timeout(150)
            await pg.click('#next'); await pg.wait_for_timeout(250)
        mb = pg.locator('.modal .btn.primary')
        if await mb.count(): await mb.click()
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/e2.png', full_page=True)
        print('grade:', await pg.inner_text('.grade'))
        print('ERR', errs)
        await b.close()
asyncio.run(main())
