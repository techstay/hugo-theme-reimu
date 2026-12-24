import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class Site(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.removeprefix("/demo") or "/")

    def log_message(self, *args):
        pass


os.chdir(sys.argv[1])
server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/demo/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("CHROME_CHANNEL", "chrome"))
    page = browser.new_page(viewport={"width": 1280, "height": 820})
    page.set_default_timeout(7000)

    def route(request):
        url = request.request.url
        if url.startswith(base):
            return request.continue_()
        if url.endswith("/mermaid.min.js"):
            if file := os.getenv("MERMAID_FIXTURE"):
                return request.fulfill(path=Path(file), content_type="text/javascript",
                                       headers={"Access-Control-Allow-Origin": "*"})
            return request.continue_()
        return request.abort()

    page.route("**/*", route)
    page.goto(base + "index.xml")
    page.evaluate("async () => { await caches.open('unrelated'); await caches.open('reimu:' + location.origin + '/demo/:old') }")
    page.goto(base + "posts/sample/")
    assert page.evaluate("""() => {
        const target = new EventTarget(), controller = new AbortController();
        let calls = 0;
        target.addEventListener("test", () => calls++, {once:true});
        target.addEventListener("test", () => calls++, {signal:controller.signal});
        controller.abort();
        target.dispatchEvent(new Event("test"));
        target.dispatchEvent(new Event("test"));
        return calls === 1;
    }""")
    page.evaluate("""async () => Promise.race([
        navigator.serviceWorker.ready.then(reg => new Promise(resolve => {
            if (reg.active.state === "activated") return resolve(true);
            reg.active.addEventListener("statechange", () => resolve(true), {once: true});
        })),
        new Promise((_, reject) => setTimeout(() => reject(Error("Worker unavailable")), 6500))
    ])""")
    cached = page.evaluate("""async () => {
        const key = (await caches.keys()).find(k => k.startsWith("reimu:" + location.origin + "/demo/:"));
        return [key, await caches.keys(), (await (await caches.open(key)).keys()).map(r=>r.url)];
    }""")
    assert "unrelated" in cached[1] and not any(k.endswith(":old") for k in cached[1]), cached
    assert len(cached[2]) == 3, cached
    svg = page.locator(".mermaid > svg")
    zoom = page.get_by_role("button", name="Zoom in", exact=True)
    zoom.wait_for()
    view = lambda: svg.evaluate("e => e.viewBox.baseVal.width")
    initial = view()
    zoom.click()
    assert view() < initial
    page.get_by_role("button", name="Reset zoom").click()
    assert view() == initial
    svg.hover()
    page.mouse.wheel(0, -100)
    page.wait_for_function("w => document.querySelector('.mermaid svg').viewBox.baseVal.width < w", arg=initial)
    before = svg.get_attribute("viewBox")
    box = svg.bounding_box()
    page.mouse.down()
    page.mouse.move(box["x"] + 10, box["y"] + 10, steps=4)
    page.mouse.up()
    assert svg.get_attribute("viewBox") != before
    svg.dblclick()
    assert view() == initial
    touch = page.context.new_cdp_session(page)
    def pinch(kind, distance):
        points = [{"x": box["x"] + box["width"] / 2 + offset, "y": box["y"] + box["height"] / 2}
                  for offset in [-distance, distance]] if distance else []
        touch.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    pinch("touchStart", 10)
    pinch("touchMove", 28)
    pinch("touchEnd", 0)
    assert view() < initial
    page.evaluate("document.body.dispatchEvent(new CustomEvent('reimu:theme-set',{detail:{isDark:true}}))")
    zoom.wait_for()
    assert zoom.count() == 1

    import json
    tips_files = list((Path(sys.argv[1]) / "live2d").glob("theme-tips.*.json"))
    assert len(tips_files) == 1, f"Expected 1 fingerprinted theme-tips json, got {tips_files}"
    tips_data = json.loads(tips_files[0].read_text(encoding="utf-8"))
    all_selectors = [item["selector"] for group in ("mouseover", "click") for item in tips_data[group]]
    invalid = page.evaluate(
        """(selectors) => selectors.filter((sel) => {
            try { document.querySelector(sel); return false; } catch { return true; }
        })""",
        all_selectors,
    )
    assert not invalid, f"Invalid CSS selectors in theme-tips.json: {invalid}"
    matched_on_article = page.evaluate(
        """(selectors) => selectors.filter((sel) => document.querySelector(sel) !== null)""",
        all_selectors,
    )
    assert len(matched_on_article) >= 12, f"Expected >=12 matched selectors on article page, got {len(matched_on_article)}: {matched_on_article}"

    if len(sys.argv) > 2:
        ex_root = sys.argv[2]

        class ExampleSite(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=ex_root, **kwargs)

            def log_message(self, *args):
                pass

        ex_server = ThreadingHTTPServer(("127.0.0.1", 0), ExampleSite)
        Thread(target=ex_server.serve_forever, daemon=True).start()
        ex_base = f"http://127.0.0.1:{ex_server.server_port}/"
        ex_page = browser.new_page(viewport={"width": 1280, "height": 820})
        ex_page.set_default_timeout(7000)
        ex_errors = []
        ex_page.on("pageerror", lambda err: ex_errors.append(str(err)))
        ex_page.route("**/*", lambda req: req.continue_() if req.request.url.startswith(ex_base) else req.abort())

        ex_page.goto(ex_base)
        ex_page.locator("#select-selected").click()
        ex_page.locator('#select-items li[data-value="zh-cn"]').click()
        ex_page.wait_for_url(ex_base + "zh-cn/")
        assert ex_page.evaluate("document.documentElement.lang") == "zh-CN"

        ex_page.goto(ex_base + "zh-cn/posts/archives-and-page-options/")
        outdate_display = ex_page.locator("#outdate-blockquote").evaluate("el => getComputedStyle(el).display")
        assert outdate_display != "none", f"Expected outdate banner visible, got {outdate_display}"
        assert "2024-06-01" in ex_page.locator("#outdate-blockquote").inner_text()

        ex_page.goto(ex_base + "posts/layout-and-interactive-shortcodes/")
        auto_gallery = ex_page.locator('.gallery-wall[data-reimu-gallery="auto"]')
        auto_gallery.locator(".photo-item img").first.wait_for()
        assert auto_gallery.locator(".photo-item").count() == 3
        assert auto_gallery.locator(".photo-item img").first.get_attribute("alt") == "Reimu Dawn"
        auto_gallery.scroll_into_view_if_needed()
        ex_page.wait_for_function(
            """() => {
                const a = document.querySelector('.gallery-wall[data-reimu-gallery="auto"] a.article-gallery-item');
                return Boolean(a && Number(a.dataset.pswpWidth) > 0 && Number(a.dataset.pswpHeight) > 0);
            }"""
        )
        sc_gallery = ex_page.locator('.gallery-wall[data-reimu-gallery="shortcode"]')
        assert sc_gallery.locator(".photo-item").count() == 3
        assert sc_gallery.locator(".photo-item img").first.get_attribute("alt") == "Reimu Dawn (Shortcode)"
        sc_gallery.scroll_into_view_if_needed()
        ex_page.wait_for_function(
            """() => {
                const a = document.querySelector('.gallery-wall[data-reimu-gallery="shortcode"] a.article-gallery-item');
                return Boolean(a && Number(a.dataset.pswpWidth) > 0 && Number(a.dataset.pswpHeight) > 0);
            }"""
        )
        standalone = ex_page.locator('img[alt="Standalone Lightbox Preview"]')
        assert standalone.count() == 1
        assert standalone.evaluate("el => el.closest('.gallery-wall') === null")
        tabs = ex_page.locator(".tabs .nav-tabs li.tab")
        tabs.nth(1).locator("a").click()
        assert "active" in (tabs.nth(1).get_attribute("class") or "")

        ex_page.goto(ex_base + "posts/getting-started/")
        ex_page.locator("#heatmap .tiles .tile").first.wait_for()
        assert ex_page.locator("#heatmap .year-option").count() >= 3

        assert not ex_errors, f"Example site JS errors: {ex_errors}"
        ex_page.close()

    browser.close()
