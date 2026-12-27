"""Optional browser regressions. Requires Python Playwright and Chrome. No API calls."""
from pathlib import Path
import json
import os
import subprocess
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(page):
    errors, calls = [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(15000)
    page.route("https://**/*", lambda route: route.abort())
    page.goto(url)
    page.click("#deck .mk0")
    page.wait_for_selector("#mknext:visible")
    page.locator('[name=pack][value=own]').check(force=True)
    page.fill("#f-own", "Lanterns")
    page.locator("#research summary").click()
    page.fill("#notes", "Paper lanterns")
    for _ in range(3):
        page.click("#mknext")
    page.fill("#f-angle", "Keep this angle")
    for _ in range(2):
        page.reload()
        assert page.input_value("#f-angle") == "Keep this angle"
        assert page.input_value("#notes") == "Paper lanterns"
        assert page.input_value("#f-own") == "Lanterns"

    example = page.evaluate("RI.geminiSample")

    def answer(route):
        task = route.request.post_data_json["task"]
        calls.append(task)
        if task == "world":
            data = {k: example[k] for k in ("characters", "rules", "title", "logline", "spirit", "originals")}
            data["outline"] = [{"title": e["title"], "beats": "Test"} for e in example["episodes"]]
        elif task == "episode":
            count = calls.count("episode")
            if count == 2:
                return route.fulfill(status=504, json={"code": "timeout", "message": "Interrupted"})
            data = example["episodes"][{1: 0, 3: 1, 4: 2}[count]]
        else:
            data = {"changes": []}
        route.fulfill(json={"text": json.dumps(data)})

    page.route("**/api/sample", answer)
    page.wait_for_selector("#mknext:visible")
    page.locator('[name=pack][value=taihang]').check(force=True)
    page.click("#mknext")
    page.locator('[name=genre][value=drama]').check(force=True)
    page.click("#mknext")
    page.click("#mknext")
    page.click("#run")
    page.wait_for_selector("#retry:visible")
    page.click("#hdr a[href='#system']")
    page.click("#job")
    page.click("#retry")
    page.wait_for_selector("#seeit:visible")
    assert calls == ["world", "episode", "episode", "episode", "episode"]
    page.click("#seeit")
    page.wait_for_selector("#theatre:visible")
    page.keyboard.press("Escape")
    page.goto(url + "#deliver")
    page.click("section[data-v='deliver'] a[href='#making']")
    page.wait_for_selector("#mfeed:visible")
    assert page.locator("#mfeed").inner_text().count("Interrupted") == 1

    page.evaluate("""() => {
        const p = structuredClone(RI.geminiSample);
        p.title.en = 'Personal edit';
        localStorage.setItem('ri.ed.' + p.id, JSON.stringify(p));
    }""")
    page.goto(url + "#make")
    page.click("#replay")
    page.click("#fast")
    page.click("#seeit")
    page.wait_for_selector("#theatre:visible")
    page.keyboard.press("Escape")
    assert page.evaluate("RI.app.p.title.en") == "Fire Dragon Night (replay)"
    assert page.evaluate("JSON.parse(localStorage.getItem('ri.ed.'+RI.geminiSample.id)).title.en") == "Personal edit"
    assert len(calls) == 5
    assert not errors, errors
    print("Draft persistence, interrupted run, history and isolated replay passed.")


def check_play(page):
    """The path everybody sees: pick, dress, watch, guess, ticket. It must work with no AI at all."""
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(8000)
    page.route("https://**/*", lambda r: r.abort())
    page.goto(url)
    assert page.locator("#deck [role=radio]").count() == 7
    page.click("#gplay")
    before = page.evaluate("JSON.stringify(RI.app.p.characters[0].look)")
    page.click('[data-part=hat] [data-turn="1"]')
    assert page.evaluate("JSON.stringify(RI.app.p.characters[0].look)") != before
    page.click("#hundo")
    assert page.evaluate("JSON.stringify(RI.app.p.characters[0].look)") == before
    page.click('[data-part=hat] [data-turn="1"]')
    page.click("#hgo")
    page.wait_for_selector("#theatre:visible")
    page.click("#thskip")
    for answer in page.evaluate("RI.quiz(RI.app.p).map(q => q.a)"):
        page.click(f'#gans [data-k="{answer}"]')
        assert page.inner_text("#gyes") == "Yes!"
        page.click("#gnext")
    page.wait_for_selector("#tkh:visible")
    assert page.inner_text("#tkh") == "You got every one!"
    page.reload()
    assert page.inner_text("#tkh") == "You got every one!"
    page.click("#tknext")
    page.wait_for_selector("#deck:visible")
    assert page.inner_text("#dcount") == "1 of 7 collected"
    assert page.evaluate("RI.app.p.characters[0].look.hat")
    assert not errors, errors
    print("Pick, dress, watch, guess and ticket passed.")
def check_direct(page):
    page.set_default_timeout(6000)
    page.route("https://**/*", lambda r: r.abort())
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(url + "#script")
    page.click('#eps [data-k="3"]')
    page.click('[data-scene="3.2"]')
    page.wait_for_function("document.querySelector('#from').dataset.id.startsWith('3.2')")
    # 3.2C is the shot with Cho in it
    page.evaluate("document.querySelector('#from').dataset.id = '3.2C'")
    page.click("#tryPreview")
    page.click("#dirClose")
    assert page.locator("#tryPreview").is_visible()
    page.click("#tryPreview")
    page.select_option("#dirActor", "cho")
    page.click("#dirColors button:nth-child(2)")
    page.click("#dirMood button:nth-child(3)")
    page.click("#dirSave")
    page.wait_for_selector("#ask:visible")
    assert page.input_value("#scope") == "3.2"
    assert page.evaluate("RI.app.p.characters[0].look.cloth") == "#ffd032"
    page.click("#undo")
    assert page.evaluate("RI.app.p.characters[0].look.cloth") != "#ffd032"
    page.reload()
    page.wait_for_selector("#ask:visible")
    assert page.evaluate("RI.app.p.characters[0].look.cloth") != "#ffd032"
    print("Mobile director, discard, apply, undo and reload passed.")


def check_edits(page):
    errors, prompts = [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(8000)
    page.route("https://**/*", lambda r: r.abort())
    page.goto(url)
    page.goto(url + "#script")
    page.click('#eps [data-k="3"]')
    page.click('[data-scene="3.2"]')
    assert page.input_value("#scope") == "3.2"
    for width in (390, 1280):
        page.set_viewport_size({"width": width, "height": 820})
        page.wait_for_function("document.querySelector('#from').dataset.id.startsWith('3.2')")
        assert page.locator("#ask").bounding_box()["width"] > 160
        assert page.locator("#scope").bounding_box()["width"] > 100
    data = {"reply": "Storm", "changes": [], "scenes": [{"id": "3.2", "time": "storm"}],
            "cast": [{"id": "cho", "cloth": "#ffcc22"}]}

    def answer(route):
        prompts.append(json.dumps(route.request.post_data_json))
        route.fulfill(json={"text": json.dumps(data)})

    page.route("**/api/sample", answer)
    page.fill("#ask", "Storm and a yellow coat")
    page.click("#askb")
    page.wait_for_selector("#compareTitle:visible")
    assert "EDIT ONLY SCENE 3.2" in prompts[-1]
    assert page.locator("#diff article").count() == 2
    assert page.evaluate("RI.app.p.characters[0].look.cloth") != "#ffcc22"
    page.click("#applyChanges")
    page.reload()
    assert page.evaluate("RI.app.p.characters[0].look.cloth") == "#ffcc22"
    assert page.evaluate("RI.app.p.episodes[2].scenes.map(s=>s.shots[0].stage.time)") == [
        "dusk", "storm", "night", "neon"]
    page.click('#eps [data-k="3"]')
    assert page.input_value("#scope") == ""
    read = """() => RI.timeline(RI.app.p,3).flatMap(x=>x.shot.stage.items
        .filter(i=>i.c).map(i=>({shot:x.id,who:i.c,mood:i.mood}))).slice(0,6)"""
    before = page.evaluate(read)
    acting = [dict(i, mood="joy" if i["mood"] != "joy" else "worry") for i in before]
    data = {"reply": "Acting", "changes": [], "acting": acting}
    page.fill("#ask", "Change six reactions")
    page.click("#askb")
    page.wait_for_selector("#compareTitle:visible")
    assert page.locator("#diff article").count() == len(acting) == 6
    page.click("#discard")
    assert page.evaluate(read) == before
    page.click("#askb")
    page.click("#applyChanges")
    assert page.evaluate(read) == acting
    page.click("#undo")
    assert page.evaluate(read) == before
    page.goto(url + "#characters")
    page.click('[data-tab="Person"]')
    page.fill('[data-f="en"]', "Mei")
    page.fill('[data-f="zh"]', "阿梅")
    page.click("#chsave")
    page.select_option("#chwho", "cho")
    page.check("#chrename")
    page.click("#chput")
    page.wait_for_url("**/#film")
    page.reload()
    assert page.evaluate("RI.app.p.characters[0].en") == "Mei"
    assert page.evaluate("RI.app.p.characters[0].zh") == "阿梅"
    assert not errors, errors
    print("Scene selection, all six previews, discard, apply, undo and character swap passed.")


if __name__ == "__main__":
    env = dict(os.environ, HOST="127.0.0.1", PORT="0", APP_PASSWORD="",
               MODEL_PROVIDER="gemini", GEMINI_API_KEY="test-only",
               GEMINI_BASE="http://127.0.0.1:1")
    with subprocess.Popen(["node", "serve.js"], cwd=ROOT, env=env, stdout=subprocess.PIPE, text=True) as server:
        try:
            url = server.stdout.readline().strip().split()[-1]
            assert url.startswith("http://127.0.0.1:")
            with sync_playwright() as runtime:
                browser = runtime.chromium.launch(channel="chrome")
                check_play(browser.new_page(reduced_motion="reduce"))
                check(browser.new_page(reduced_motion="reduce"))
                check_direct(browser.new_page(reduced_motion="reduce"))
                check_edits(browser.new_page(reduced_motion="reduce"))
                browser.close()
        finally:
            server.terminate()
