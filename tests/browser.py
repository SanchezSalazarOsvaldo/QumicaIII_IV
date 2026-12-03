import asyncio, sys
from playwright.async_api import async_playwright
ROOT = 'file:///home/claude/quimica3-lab/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width':1500,'height':950})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        views = sys.argv[1].split(',') if len(sys.argv)>1 else ['inicio']
        for v in views:
            await pg.goto(ROOT + '#/' + v)
            await pg.wait_for_timeout(900)
            name = v.replace('/','_')
            await pg.screenshot(path=f'/tmp/shot_{name}.png', full_page=False)
            print('ok', v)
        print('ERRORS:', errs)
        await b.close()
asyncio.run(main())
