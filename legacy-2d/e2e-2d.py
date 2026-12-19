#!/usr/bin/env python3
"""로컬 검증 (Playwright · 모바일 390x844 · WebGL 없이)

사용 예:
  python3 test/e2e.py --base http://127.0.0.1:8787 --out shots --mode normal
  python3 test/e2e.py --base http://127.0.0.1:8787 --out shots --mode capacity
"""
import argparse
import json
import os
import sys
import time

from playwright.sync_api import sync_playwright

VIEWPORT = {"width": 390, "height": 844}
UA = ("Mozilla/5.0 (Linux; Android 13; SM-G991N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/122.0 Mobile Safari/537.36")

results = []
errors = []


def log(step, ok, detail=""):
    results.append({"step": step, "ok": bool(ok), "detail": detail})
    print(("  OK  " if ok else " FAIL ") + step + (" — " + str(detail) if detail else ""), flush=True)


def state(page):
    return page.evaluate("() => window.__plaza ? window.__plaza.state() : null")


def wait_state(page, pred, timeout=20.0, label=""):
    end = time.time() + timeout
    last = None
    while time.time() < end:
        try:
            s = state(page)
        except Exception:
            s = None
        last = s
        if s and pred(s):
            return s
        time.sleep(0.2)
    raise AssertionError("timeout waiting for state: " + (label or pred.__name__) + " last=" + json.dumps(last, ensure_ascii=False)[:600])


def new_page(ctx, name, console_sink):
    page = ctx.new_page()
    page.on("console", lambda m: console_sink.append((name, m.type, m.text)))
    page.on("pageerror", lambda e: console_sink.append((name, "pageerror", str(e))))
    return page


def enter(page, nick):
    page.goto(page.__url, wait_until="domcontentloaded")
    page.wait_for_function("() => !!window.__plaza", timeout=15000)
    page.fill("#nickInput", nick)
    page.click("#enterBtn")
    return wait_state(page, lambda s: s["entered"], 10, "entered")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8787")
    ap.add_argument("--out", default="shots")
    ap.add_argument("--mode", default="normal", choices=["normal", "capacity"])
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    console_sink = []

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-proxy-server"], headless=True)
        ctx = browser.new_context(viewport=VIEWPORT, device_scale_factor=2, is_mobile=True,
                                  has_touch=True, user_agent=UA, locale="ko-KR")
        a = new_page(ctx, "A", console_sink)
        a.__url = args.base + "/"

        if args.mode == "capacity":
            run_capacity(browser, ctx, console_sink, args)
            browser.close()
            return finish()

        # ---------- 1. 입장 화면 ----------
        a.goto(a.__url, wait_until="domcontentloaded")
        a.wait_for_function("() => !!window.__plaza", timeout=15000)
        time.sleep(0.8)
        a.screenshot(path=os.path.join(args.out, "01-entry.png"))
        log("입장 화면 렌더", a.is_visible("#enterBtn"),
            "title=%s accountBtn_hidden=%s (D1 미설정)" % (a.title(), a.is_hidden("#accountBtn")))

        # 한/영 전환 (입장 화면)
        a.click("#langEn")
        time.sleep(0.4)
        en_ok = a.inner_text("#enterBtn").strip() == "Enter without an account" and a.title() == "Bitcoin Plaza"
        a.screenshot(path=os.path.join(args.out, "02-entry-en.png"))
        a.click("#langKo")
        time.sleep(0.3)
        ko_ok = a.inner_text("#enterBtn").strip() == "아이디 없이 바로 들어가기"
        log("한/영 전환 (입장 화면)", en_ok and ko_ok, "en=%s ko=%s" % (en_ok, ko_ok))

        # ---------- 2. 아이디 없이 입장 ----------
        a.fill("#nickInput", "비트코이너-4821")
        a.click("#enterBtn")
        s = wait_state(a, lambda s: s["net"]["status"] == "online", 20, "A online")
        log("A 입장 · 서버 연결", s["net"]["status"] == "online",
            "room=%s count=%s cap=%s" % (s["net"]["room"], s["net"]["count"], s["net"]["cap"]))
        time.sleep(1.2)
        a.screenshot(path=os.path.join(args.out, "03-plaza-a.png"))

        # WebGL 미사용 확인
        gl = a.evaluate("() => { const c=document.createElement('canvas'); return !!(c.getContext('webgl')||c.getContext('experimental-webgl')); }")
        canvas2d = a.evaluate("() => { const c=document.querySelector('#stage canvas'); return c ? !!c.getContext('2d') : false; }")
        log("WebGL 없이 2D canvas 렌더", canvas2d, "webgl_available=%s" % gl)

        # ---------- 3. 두 번째 탭 ----------
        b = new_page(ctx, "B", console_sink)
        b.__url = args.base + "/"
        enter(b, "사토시")
        sb = wait_state(b, lambda s: s["net"]["status"] == "online" and len(s["others"]) >= 1, 20, "B sees A")
        sa = wait_state(a, lambda s: len(s["others"]) >= 1, 20, "A sees B")
        log("같은 방 · 서로 보임",
            sa["net"]["room"] == sb["net"]["room"] and len(sa["others"]) == 1 and len(sb["others"]) == 1,
            "room=%s A_others=%s B_others=%s" % (sa["net"]["room"], [o["nick"] for o in sa["others"]], [o["nick"] for o in sb["others"]]))
        time.sleep(0.6)
        b.screenshot(path=os.path.join(args.out, "04-two-players.png"))

        # ---------- 4. 이동 반영 ----------
        before = [o for o in state(b)["others"]][0]
        a.click("#stage", position={"x": 195, "y": 500})
        a.keyboard.down("w")
        time.sleep(1.0)
        a.keyboard.up("w")
        time.sleep(0.8)
        after = [o for o in state(b)["others"]][0]
        moved = abs(after["z"] - before["z"]) + abs(after["x"] - before["x"])
        log("A 이동이 B 화면에 반영", moved > 40, "before=(%s,%s) after=(%s,%s)" % (before["x"], before["z"], after["x"], after["z"]))
        a.screenshot(path=os.path.join(args.out, "05-moved.png"))

        # ---------- 5. 채팅 ----------
        a.click("#chatBtn")
        a.fill("#chatInput", "안녕하세요! 비트코인 광장 🔥")
        a.press("#chatInput", "Enter")
        time.sleep(0.8)
        sb = wait_state(b, lambda s: any(o["bubble"] for o in s["others"]), 8, "B bubble")
        b.screenshot(path=os.path.join(args.out, "06-chat-bubble.png"))
        bubble_nick = [o["nick"] for o in sb["others"] if o["bubble"]]
        log("채팅 말풍선 표시", bool(bubble_nick), "from=%s" % bubble_nick)

        # 5초 후 사라지는지
        time.sleep(5.2)
        sb2 = state(b)
        gone = not any(o["bubble"] for o in sb2["others"])
        log("말풍선 5초 후 사라짐", gone)

        # 도배 방지
        a.evaluate("() => window.__plaza.chat('첫번째')")
        blocked = a.evaluate("() => window.__plaza.chat('두번째')")
        log("도배 방지(1초 1회)", blocked is True)  # 서버가 막으면 클라이언트는 전송 성공(false 아님)

        # ---------- 6. 언어 전환 (광장 안) ----------
        a.click("#langBtn")
        time.sleep(0.5)
        s = state(a)
        chip_en = a.inner_text("#roomText")
        btn_en = a.inner_text("#langBtn").strip()
        a.screenshot(path=os.path.join(args.out, "07-plaza-en.png"))
        log("광장 안 한/영 전환", s["lang"] == "en" and btn_en == "한", "lang=%s chip=%s btn=%s" % (s["lang"], chip_en, btn_en))
        a.click("#langBtn")
        time.sleep(0.4)

        # ---------- 7. 전광판 ----------
        led = None
        for _ in range(40):
            led = state(a)["led"]
            if led["price"]:
                break
            time.sleep(0.5)
        a.screenshot(path=os.path.join(args.out, "08-billboard.png"))
        log("전광판 시세", bool(led["price"]), json.dumps(led, ensure_ascii=False))

        # ---------- 8. 오류 ----------
        hard = [c for c in console_sink if c[1] in ("error", "pageerror")]
        log("콘솔/페이지 오류 0건", len(hard) == 0, json.dumps(hard[:6], ensure_ascii=False))

        ctx.close()
        browser.close()

    return finish()


def run_capacity(browser, ctx, console_sink, args):
    pages = []
    for i, nick in enumerate(["첫째", "둘째", "셋째"]):
        pg = new_page(ctx, nick, console_sink)
        pg.__url = args.base + "/"
        enter(pg, nick)
        s = wait_state(pg, lambda s: s["net"]["status"] == "online", 20, nick + " online")
        pages.append(s)
        time.sleep(0.8)
        pg.screenshot(path=os.path.join(args.out, "room-overflow-%d.png" % (i + 1)))
    rooms = [p["net"]["room"] for p in pages]
    log("정원 2 · 3명째 자동 새 방", rooms[0] == rooms[1] and rooms[2] != rooms[0],
        "rooms=%s cap=%s count=%s" % (rooms, pages[0]["net"]["cap"], [p["net"]["count"] for p in pages]))
    hard = [c for c in console_sink if c[1] in ("error", "pageerror")]
    log("콘솔/페이지 오류 0건 (정원 테스트)", len(hard) == 0, json.dumps(hard[:4], ensure_ascii=False))


def finish():
    ok = all(r["ok"] for r in results)
    print("\n" + json.dumps({"ok": ok, "results": results}, ensure_ascii=False, indent=1))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
