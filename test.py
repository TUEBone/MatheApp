from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for w,h in [(390,844),(768,1024),(1440,900),(320,568)]:
        page=browser.new_page(reduced_motion="reduce",viewport=dict(width=w,height=h))
        page.set_default_timeout(2500)
        page.goto('http://127.0.0.1:3000')
        page.fill('input','Emilia')
        page.click('.primary')
        for i in range(3):
            page.click("#settings")
            assert not page.locator("nav").is_visible()
            page.click("summary")
            page.locator('nav button').nth(i).click()
            assert not page.locator("dialog").is_visible()
            page.reload()
            assert page.locator('body').get_attribute('data-theme')==str(i)
            assert page.inner_text('h1')=='Hallo Emilia!'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if w==390:
                page.wait_for_timeout(400)
                page.screenshot(path=f'../scratch/{i}.png')
        for g in range(8,14):
            page.select_option('select',str(g))
            page.get_by_text(f'Für Klasse {g}',exact=False).wait_for()
        page.click('.back')
        for i in range(2):
            for j in range(2):
                page.locator('.row').nth(i).click()
                page.wait_for_url(f'**/#7/{i}')
                page.locator('.row').nth(j).click()
                page.click('.primary')
                assert page.is_visible('.paper p')
                page.click('.back')
                page.wait_for_url(f'**/#7/{i}')
                page.click('.back')
                page.wait_for_url('**/#7')
        page.click('footer a')
        page.click('.row')
        page.wait_for_selector('.paper')
        print(w,'OK')
        page.close()
