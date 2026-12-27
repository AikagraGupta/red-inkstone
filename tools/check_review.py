"""Test the complete client workflow using a temporary local server and offline client."""
from pathlib import Path
import os, subprocess, tempfile, zipfile
from playwright.sync_api import sync_playwright


def check(context, url, work):
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda exc:errors.append(str(exc)))
    page.set_default_timeout(12000)
    page.goto(url,wait_until="domcontentloaded")
    def share(target):
        page.click('#tabs a[href="#deliver"]')
        page.click(f'section[data-v="deliver"] a[href="#{target}"]')
    page.goto(url.rstrip('/')+'/#script')
    share('review')
    page.wait_for_selector('.rdFrame')
    assert '3.2B' in page.inner_text('[data-scene-title]')
    share('deliveryCheck')
    page.fill('#clientOrg','Example Museum')
    page.fill('#clientUse','Mid-Autumn gallery film')
    page.select_option('#clientMarket','hk')
    page.select_option('select[name=basis]','Licensed')
    page.fill('#assetEditor [name=ref]','internal-001')
    page.fill('#assetEditor [name=owner]','Test Studio')
    page.fill('#assetEditor [name=scope]','Gallery only')
    page.select_option('#assetEditor [name=territory]','hk')
    page.fill('#assetEditor [name=expires]','2099-01-01')
    assert 'Noted' in page.inner_text('#regIssues')
    page.click('[data-grade="match"]')
    assert page.evaluate("RI.review.continuity(RI.app.p).visual.checked") == 1
    share('review')
    with page.expect_download() as d:
        page.click('button[data-send]')
    file=work/'review.html'
    d.value.save_as(file)
    assert 'internal-001' not in file.read_text(encoding='utf8')
    client=context.new_page()
    client.on("pageerror",lambda exc:errors.append(str(exc)))
    client.route("https://**/*",lambda r:r.abort())
    client.goto(file.as_uri())
    client.wait_for_selector('button[data-send]')
    assert '3.2B' in client.inner_text('[data-scene-title]')
    client.select_option('[data-lang]','pt')
    client.click('.rdLine summary >> nth=0')
    client.fill('#rdText','Change the lantern to red.')
    client.click('[data-next]')
    client.click('[data-decision="approved"]')
    with client.expect_download() as d:
        client.click('button[data-send]')
    feedback=work/'response.json'
    d.value.save_as(feedback)
    page.on('dialog',lambda d:d.accept())
    page.set_input_files('#feedbackFile',feedback)
    page.wait_for_selector('#reviewQueue button')
    assert page.input_value('#rdText')=='Change the lantern to red.'
    page.click('[data-revise]')
    page.wait_for_selector('#ask:visible')
    assert page.input_value('#scope')=='3.2'
    assert 'Change the lantern' in page.input_value('#ask')
    page.click('#tabs a[href="#deliver"]')
    with page.expect_download(timeout=50000) as z:
        page.click('#zip')
    z.value.save_as(work/'pack.zip')
    with zipfile.ZipFile(work/'pack.zip') as f:
        assert 'review/client.html' in f.namelist()
        assert 'internal-001' in f.read('review/asset-register.json').decode()
        assert 'internal-001' not in f.read('review/client.html').decode()
        assert any(x.endswith('.pdf') for x in f.namelist())
    share('deliveryCheck')
    page.select_option('#branchMarket','pt')
    page.click('#newEdition')
    page.wait_for_selector('#reviewDesk h1:visible')
    assert page.evaluate('RI.app.p.market')=='pt'
    assert 'Portugal' in page.inner_text('#reviewDesk h1')
    assert page.inner_text('[data-count]').startswith('0 of ')
    page.click('#adaptShot')
    page.wait_for_selector('#ask:visible')
    assert 'Portugal' in page.input_value('#ask')
    assert any('cover' in s for s in page.evaluate('RI.review.licences(RI.app.p)[0].flags'))
    assert page.evaluate("JSON.parse(localStorage.getItem('ri.ed.grass-dragon')).commission.market") == 'hk'
    assert not errors, errors
    print('Offline client, returned notes, production ZIP, market edition and territorial checks passed.')


if __name__=='__main__':
    env=dict(os.environ,PORT='0',HOST='127.0.0.1',GEMINI_API_KEY='test-only',GEMINI_BASE='http://127.0.0.1:1',APP_PASSWORD='')
    with subprocess.Popen(['node','serve.js'],env=env,stdout=subprocess.PIPE,text=True,cwd=Path(__file__).resolve().parents[1]) as server:
        try:
            url=server.stdout.readline().strip().split()[-1]
            with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
                browser=pw.chromium.launch(channel='chrome')
                ctx=browser.new_context(reduced_motion='reduce')
                ctx.route("https://**/*",lambda r:r.abort())
                check(ctx,url,Path(work))
                browser.close()
        finally:
            server.terminate()
