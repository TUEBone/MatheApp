from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = browser.new_page(viewport=dict(width=390,height=844),reduced_motion="reduce")
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto('http://127.0.0.1:3000')
    p.fill('input','Emilia')
    p.click('.primary')
    p.evaluate("""() => {
      const original=memoryDeck
      memoryDeck=(...args)=>window.cards=original(...args)
      const delay=window.setTimeout
      window.setTimeout=(fn,ms)=>delay(fn,ms>=850?25:ms)
    }""")
    for topic in ['Dreisatz','Prozentrechnung']:
        p.get_by_text(topic,exact=True).click()
        p.get_by_text('Spiele',exact=True).click()
        for mode,count in enumerate([40,56,62]):
            p.locator('.setup fieldset').first.locator('label').nth(mode).click()
            p.locator('.sizes label').nth(mode).click()
            p.click('.primary')
            p.wait_for_selector('.tile')
            assert p.locator('.tile').count()==count
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if mode==0:
                p.evaluate("""async () => {
                  for(const value of new Set(cards.map(c=>c.value))){
                    document.querySelectorAll('.tile').forEach((b,i)=>{if(cards[i].value===value)b.click()})
                    await new Promise(resolve=>setTimeout(resolve,45))
                  }
                }""")
                p.wait_for_selector('.finish')
                p.click('.finish button')
                p.wait_for_selector('.tile')
            else:
                p.evaluate("""() => {
                  const tiles=document.querySelectorAll('.tile')
                  tiles[0].click()
                  tiles[cards.findIndex(c=>c.value!==cards[0].value)].click()
                }""")
                if mode==2:
                    p.wait_for_function("document.querySelector('#message').textContent.includes('Spieler 2')")
                else:
                    p.wait_for_function("document.querySelector('#message').textContent.includes('Emilia ist dran')")
            p.click('.leave')
        p.click('.gameHead a')
        p.click('.back')
    assert not errors,errors
    print('OK')
