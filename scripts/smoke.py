"""Run against a local static server on port 4173."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def expected_download(link):
    href = link.get_attribute('href')
    name = Path(href).name
    assert href == f'data/{name}'
    folder = 'published' if name.endswith('.json') else 'raw'
    return (Path('data') / folder / name).read_bytes()


base = os.getenv('SITE_URL', 'http://localhost:4173/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH') or (
        '/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None
    ), args=['--no-sandbox'])
    for width in (1366, 375):
        print('Testing width',width,flush=True)
        page = browser.new_page(viewport=dict(width=width, height=920))
        requests, errors = [], []
        page.set_default_timeout(8000)
        page.on('request', lambda req: requests.append(req.url))
        page.on('console', lambda msg: errors.append(msg.text) if 'Unable to decode image' in msg.text else None)
        page.on('pageerror', lambda err: errors.append(err))

        def check():
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
            assert all(url.startswith(base) for url in requests)
            assert not errors, errors

        page.goto(base)
        page.wait_for_selector('.geography a')
        assert page.locator('.geography a').count() == 1
        assert page.locator('.unavailable').count() == 50
        page.screenshot(path=f'/tmp/map{width}.png')
        check()
        page.click('.geography a' if width > 810 else '.locality a')
        page.get_by_role('heading', name='Explore Indiana').wait_for()
        assert page.locator('.unavailable').count() == 92
        assert page.locator('.geography a').count() == 1
        page.screenshot(path=f'/tmp/state{width}.png')
        check()
        page.get_by_role('button', name='← All states').click()
        page.get_by_role('heading', name='Explore by state').wait_for()
        page.go_back()
        page.get_by_role('heading', name='Explore Indiana').wait_for()
        page.click('.geography a' if width > 810 else '.locality a')
        page.wait_for_selector('.ring')
        page.screenshot(path=f'/tmp/overview{width}.png')
        assert page.inner_text('.ring strong') == '$1.795B'
        check()
        page.check('input')
        assert page.inner_text('.ring strong') == '$2.543B'
        page.click('.legend:last-child')
        page.wait_for_selector('input[placeholder*="fund"]')
        assert '$748,267,299.87' in page.inner_text('#count')
        page.select_option('select:first-of-type', index=0)
        assert '861 records' in page.inner_text('#count')
        page.click('#next')
        page.get_by_text('Page 2 of 87',exact=True).wait_for()
        assert page.locator('.filters select').count() == 1
        page.locator('.sort-heading').last.click()
        page.get_by_text('Page 1 of 87',exact=True).wait_for()
        assert '$0.71' in page.locator('#results strong').first.inner_text()
        check()
        for heading in page.locator('.sort-heading').all():
            heading.click()
            assert 'sorted ascending' in heading.get_attribute('aria-label')
            heading.press('Enter')
            assert 'sorted descending' in heading.get_attribute('aria-label')
        page.click('a[href="#contracts"]')
        page.wait_for_selector('input[placeholder*="vendor"]')
        page.wait_for_selector('.filing button:disabled')
        assert page.locator('.filters select').count() == 1
        for date in ['09/15/2026', '12/16/2026']:
            page.locator('.sort-heading').nth(1).click()
            assert date in page.locator('.summary').first.inner_text()
        page.screenshot(path=f'/tmp/sorting{width}.png')
        page.locator('.sort-heading').last.click()
        page.locator('.sort-heading').last.click()
        page.click('.summary')
        assert 'unavailable' in page.inner_text('article')
        page.keyboard.press('Escape')
        page.fill('input','Schmidt')
        assert '2 records' in page.inner_text('#count')
        page.select_option('select:first-of-type',label='Amendments')
        assert '1 record ' in page.inner_text('#count')
        assert '$41,000.00' in page.inner_text('#results')
        page.select_option('select:first-of-type', index=0)
        readers = page.locator('.filing a[target="_blank"]')
        assert readers.count() == 2
        for link, filename in zip(readers.all(), ['22751-A1.pdf', '22751.pdf']):
            link.scroll_into_view_if_needed()
            scroll = page.evaluate('scrollY')
            link.click()
            first = page.wait_for_selector('.sheets [data-page="1"] canvas[data-rendered]')
            assert first.evaluate("""canvas => {
                const pixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
                return pixels.some((v,i) => i%4===0 && v<128 && pixels[i+3]>0)
            }""")
            if filename == "22751-A1.pdf":
                page.screenshot(path=f"/tmp/reader{width}.png")
            total = 7 if 'A1' in filename else 20
            assert page.inner_text('#position') == f'Page 1 of {total}'
            page.click('#forward')
            assert page.inner_text('#position') == f'Page 2 of {total}'
            page.click('#more')
            assert page.inner_text('#scale') == '125%'
            page.click('#less')
            page.click('#back')
            if width > 720:
                page.click('#expand')
                page.wait_for_selector('.reader.expanded')
                page.click('#expand')
            assert page.locator('.reader a[download]').get_attribute('href') == base+'data/'+filename
            with page.expect_popup() as popup:
                page.click('.reader a[target]')
            tab = popup.value
            tab.wait_for_url(base + 'data/' + filename)
            assert tab.evaluate('document.contentType') == 'application/pdf'
            tab.close()
            page.keyboard.press('Escape')
            page.wait_for_selector('.reader', state='detached')
            assert page.evaluate('scrollY') == scroll
            assert page.input_value('input') == 'Schmidt'
        check()
        for link in page.locator('.filing a[download]').all():
            with page.expect_download() as event:
                link.click()
            assert event.value.path().read_bytes() == expected_download(link)
        assert page.locator('.filing a[download]').count() == 2
        page.screenshot(path=f'/tmp/contracts{width}.png')
        page.locator('.summary .action').first.click()
        page.wait_for_function("document.querySelector('dialog img')?.naturalWidth > 0")
        assert page.locator('dialog img').get_attribute('src') == 'data/22751-A1.jpg'
        page.screenshot(path=f'/tmp/quick{width}.png')
        assert '22.4%' in page.inner_text('article')
        if width > 720:
            page.click('article img')
            page.wait_for_selector('.reader canvas[data-rendered]')
            page.click('#reader-title')
            assert page.is_visible('.reader')
            page.mouse.click(5, 5)
            page.wait_for_selector('.reader', state='detached')
            assert page.is_visible('article')
        page.mouse.click(5, 5)
        page.wait_for_selector('dialog[open]', state='detached')
        check()
        page.click('nav a[href="#sources"]')
        page.wait_for_selector('.source')
        links = page.locator('main a[download]').all()
        assert len(links)==7
        for link in links:
            with page.expect_download() as event:
                link.click()
            assert event.value.path().read_bytes()==expected_download(link)
        check()
        page.close()
    browser.close()
