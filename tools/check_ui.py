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
    page.locator("#ps button").first.click()
    page.locator("nav a[href='#make']").click()
    page.fill("#f-angle", "Keep this angle")
    page.locator('[name=pack][value=own]').check(force=True)
    page.fill("#f-own", "Lanterns")
    page.locator("#research summary").click()
    page.fill("#notes", "Paper lanterns")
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
    page.locator('[name=pack][value=taihang]').check(force=True)
    page.locator('[name=genre][value=drama]').check(force=True)
    page.click("#run")
    page.wait_for_selector("#retry:visible")
    page.click("nav a[href='#tools']")
    page.click("#job")
    page.click("#retry")
    page.wait_for_selector("#seeit:visible")
    assert calls == ["world", "episode", "episode", "episode", "episode"]
    page.click("#seeit")
    page.wait_for_selector("#theatre:visible")
    page.keyboard.press("Escape")
    page.click("#tabs a[href='#making']")
    assert page.locator("#mfeed").inner_text().count("Interrupted") == 1

    page.evaluate("""() => {
        const p = structuredClone(RI.geminiSample);
        p.title.en = 'Personal edit';
        localStorage.setItem('ri.ed.' + p.id, JSON.stringify(p));
    }""")
    page.click("nav a[href='#make']")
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
                check(browser.new_page(reduced_motion="reduce"))
                browser.close()
        finally:
            server.terminate()
