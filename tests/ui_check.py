"""Pruebas de interfaz: valencia estricta, ejercicios, examen y calculadoras (Chrome sin cabeza)."""
import asyncio
from playwright.async_api import async_playwright
ROOT = 'file:///home/claude/quimica3-lab/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1500, 'height': 950})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(ROOT + '#/constructor'); await pg.wait_for_timeout(600)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(600)
        box = await pg.locator('.lab .editor svg.canvas').bounding_box()
        cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        await pg.mouse.click(cx, cy)            # coloca C
        await pg.wait_for_timeout(100)
        for i in range(6):                      # intenta 6 crecimientos desde el mismo C
            await pg.mouse.click(cx, cy); await pg.wait_for_timeout(120)
        info = await pg.evaluate("""()=>{ const ed=document.querySelector('.lab .editor'); const m=SQ.App.lastBuilderMol; const c=m.atoms[0]; return {atoms:m.atoms.length, bonds:m.bondOrderSum(c.id), full:!!document.querySelector('.atom.full'), toast:(document.querySelector('.toast')||{}).textContent||''}; }""")
        print('valencia C:', info)
        assert info['bonds'] == 4 and info['atoms'] == 5, info
        # oxígeno: cambiar el C central a O debe negarse (tiene 4 enlaces)
        await pg.mouse.move(cx, cy); await pg.keyboard.press('o'); await pg.wait_for_timeout(150)
        el = await pg.evaluate("SQ.App.lastBuilderMol.atoms[0].el")
        print('cambiar a O con 4 enlaces ->', el); assert el == 'C'
        await pg.screenshot(path='/tmp/shot_valence.png')
        # nombre
        await pg.fill('#lab-name', '2-metil-3-hexanol'); await pg.press('#lab-name', 'Enter'); await pg.wait_for_timeout(500)
        nm = await pg.inner_text('.an-name'); print('nombre:', nm)
        await pg.fill('#val-in', '2-metilhexan-3-ol'); await pg.click('#val-btn'); await pg.wait_for_timeout(200)
        print('validación:', (await pg.inner_text('#val-out'))[:80])
        await pg.screenshot(path='/tmp/shot_lab_mol.png')
        # ejercicios numéricos de gases
        await pg.goto(ROOT + '#/practica/gases/boyle'); await pg.wait_for_timeout(700)
        await pg.screenshot(path='/tmp/shot_ex_gas.png')
        ans = await pg.evaluate("(()=>{ return null })()")
        await pg.fill('.answer-row input', '1.234'); await pg.click('.answer-row .btn'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/shot_ex_gas_fb.png')
        # ejercicio de dibujo
        await pg.goto(ROOT + '#/practica/nomenclatura/dibujar'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/shot_ex_draw.png')
        # ejercicios de cada tema
        for t in ['mecanismos', 'hidrocarburos', 'oxigenados', 'benceno', 'isomeria', 'disoluciones']:
            await pg.goto(ROOT + '#/practica/' + t); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'/tmp/shot_ex_{t}.png')
        # examen rápido en modo guiado
        await pg.goto(ROOT + '#/examen'); await pg.wait_for_timeout(500)
        await pg.click('[data-p="rapido"]'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='/tmp/shot_exam_q.png')
        await pg.click('#fin'); await pg.wait_for_timeout(300)
        await pg.click('.modal .btn.primary'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/shot_exam_res.png')
        # calculadora de gases
        await pg.goto(ROOT + '#/gases'); await pg.wait_for_timeout(400)
        await pg.click('.tab[data-id="leyes"]'); await pg.wait_for_timeout(300)
        await pg.select_option('#pre', '0'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/shot_gas_law.png')
        await pg.goto(ROOT + '#/disoluciones'); await pg.wait_for_timeout(400); await pg.click('.tab[data-id="calc"]'); await pg.wait_for_timeout(300)
        await pg.select_option('#pre', '5'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/shot_sol_law.png')
        await pg.goto(ROOT + '#/reacciones'); await pg.wait_for_timeout(500); await pg.click('.tab[data-id="sim"]'); await pg.wait_for_timeout(300)
        await pg.click('.rx-item[data-id="hidrohalogenacion"]'); await pg.wait_for_timeout(200); await pg.click('#go'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/shot_rx.png')
        await pg.goto(ROOT + '#/benceno'); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/shot_benz.png')
        await pg.evaluate("document.documentElement.dataset.theme='dark'"); await pg.goto(ROOT + '#/inicio'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/shot_dark.png')
        print('ERRORS:', errs)
        await b.close()
asyncio.run(main())
