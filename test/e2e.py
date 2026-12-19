#!/usr/bin/env python3
"""로컬/배포 검증 (Playwright · 모바일 390x844 · WebGL 표준 브라우저)
프런트엔드: 뮤즈 '비트코인 마당' 3D(WebGL) + Cloudflare Worker/Durable Object 멀티플레이

사용 예:
  python3 test/e2e.py --base http://127.0.0.1:8080 --out shots --mode normal
  ROOM_CAPACITY=2 새 서버 → python3 test/e2e.py --base http://127.0.0.1:8080 --out shots/cap --mode capacity
  python3 test/e2e.py --base https://hodlplaza.com --out shots/live --mode live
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
LAUNCH_ARGS = ["--no-proxy-server", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]

results = []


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
    raise AssertionError("timeout waiting for state: " + (label or "?") + " last=" + json.dumps(last, ensure_ascii=False)[:600])


def new_page(ctx, name, sink):
    pg = ctx.new_page()
    pg.on("console", lambda m: sink.append((name, m.type, m.text[:300])))
    pg.on("pageerror", lambda e: sink.append((name, "pageerror", str(e)[:500])))
    return pg


def open_page(ctx, base, name, sink):
    pg = new_page(ctx, name, sink)
    pg._url = base + "/"
    pg.goto(pg._url, wait_until="domcontentloaded")
    pg.wait_for_function("() => !!window.__plaza", timeout=30000)
    return pg


def enter_as(pg, name):
    pg.click("#makeIdBtn")
    pg.wait_for_selector("#idForm.open", timeout=5000)
    pg.fill("#idInput", name)
    pg.click("#idEnterBtn")
    return wait_state(pg, lambda s: s["entered"], 10, "entered " + name)


def enter_guest(pg):
    pg.click("#guestBtn")
    return wait_state(pg, lambda s: s["entered"], 10, "entered guest")


def wait_online(pg, timeout=20):
    return wait_state(pg, lambda s: s["net"]["status"] == "online", timeout, "online")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8080")
    ap.add_argument("--out", default="shots")
    ap.add_argument("--mode", default="normal", choices=["normal", "capacity", "live"])
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    sink = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=LAUNCH_ARGS)
        ctx = browser.new_context(viewport=VIEWPORT, device_scale_factor=2, is_mobile=True,
                                  has_touch=True, user_agent=UA, locale="ko-KR")
        if args.mode == "capacity":
            run_capacity(browser, ctx, sink, args)
            browser.close()
            return finish()

        a = open_page(ctx, args.base, "A", sink)
        time.sleep(1.2)
        a.screenshot(path=os.path.join(args.out, "01-entry.png"))

        # ---------- 1. 입장 화면 ----------
        s0 = state(a)
        gl = a.evaluate("() => !!document.createElement('canvas').getContext('webgl')")
        log("입장 화면 (뮤즈 3D · WebGL)",
            a.is_visible("#guestBtn") and a.is_visible("#makeIdBtn") and gl and "비트코인" in a.title(),
            "title=%s webgl=%s guest=%s makeId=%s" % (a.title(), gl, a.inner_text("#guestBtn").strip(), a.inner_text("#makeIdBtn").strip()))
        log("언어 버튼 KR/US/JP · 노래 4버튼",
            a.locator(".langBtn").count() == 3 and a.locator(".trackBtn").count() == 4,
            "langs=%s tracks=%s" % (a.locator(".langBtn").count(), a.locator(".trackBtn").count()))

        # ---------- 2. 티커 (KR/US/JP) ----------
        led = None
        for _ in range(40):
            led = state(a)["led"]
            if led.get("BTC", {}).get("price"):
                break
            time.sleep(0.4)
        krw_price = led["BTC"]["price"]
        log("시세 전광판 KR 원화", krw_price and krw_price > 1000000, "BTC=₩%s src_stale=%s" % (krw_price, state(a)["ledStale"]))
        a.click('.langBtn[data-lang="us"]')
        wait_state(a, lambda s: s["lang"] == "us", 8, "lang us")
        a.wait_for_function("() => document.getElementById('guestBtn').textContent.indexOf('no ID') >= 0", timeout=8000)
        en_ok = "no ID" in a.evaluate("() => document.getElementById('guestBtn').textContent")
        us_price = 0
        for _ in range(30):
            us_price = state(a)["led"]["BTC"]["price"] or 0
            if 100 < us_price < 500000:
                break
            time.sleep(0.3)
        log("US 전환 · 달러 시세", en_ok and 100 < us_price < 500000, "lang=%s guest=%s BTC=$%s" % (state(a)["lang"], a.inner_text("#guestBtn").strip(), us_price))
        a.screenshot(path=os.path.join(args.out, "02-entry-us.png"))
        a.click('.langBtn[data-lang="jp"]')
        wait_state(a, lambda s: s["lang"] == "jp", 8, "lang jp")
        a.wait_for_function("() => document.getElementById('guestBtn').textContent.indexOf('ID') >= 0", timeout=8000)
        jp_ok = "ID" in a.evaluate("() => document.getElementById('guestBtn').textContent")
        jp_price = 0
        for _ in range(30):
            jp_price = state(a)["led"]["BTC"]["price"] or 0
            if 1000000 < jp_price < 30000000:
                break
            time.sleep(0.3)
        log("JP 전환 · 엔화 시세", jp_ok and 1000000 < jp_price < 30000000 and jp_price != krw_price,
            "lang=%s guest=%s BTC=¥%s" % (state(a)["lang"], a.inner_text("#guestBtn").strip(), jp_price))
        a.click('.langBtn[data-lang="kr"]')
        wait_state(a, lambda s: s["lang"] == "kr", 8, "lang kr")

        # 서버 API 직접 확인
        api = a.evaluate("() => fetch('api/ticker').then(r=>r.json()).then(j=>({ok:j.ok,krw:j.krw&&j.krw.BTC,usd:j.usd&&j.usd.BTC,jpy:j.jpy&&j.jpy.BTC,fx:j.fx,stale:j.stale}))")
        log("/api/ticker KR/US/JP", bool(api["ok"] and api["krw"] and api["usd"] and api["jpy"]),
            "krw=%s usd=%s jpy=%s fx=%s" % (api["krw"] and api["krw"]["price"], api["usd"] and api["usd"]["price"], api["jpy"] and api["jpy"]["price"], api["fx"]))

        # TOP 15 (하루 1회 서버 캐시)
        t15 = a.evaluate("() => fetch('api/top15').then(r=>r.json())")
        t15b = a.evaluate("() => fetch('api/top15').then(r=>r.json())")
        st15 = state(a)["top15"]
        log("/api/top15 (TOP 15 · 일 1회 캐시)",
            t15.get("ok") and len(t15.get("items", [])) == 15 and t15.get("day") == t15b.get("day")
            and t15.get("generatedAt") == t15b.get("generatedAt") and st15 and st15[0]["btc"] == t15["items"][0]["btc"],
            "day=%s generatedAt=%s top=%s/%s client=%s" % (t15.get("day"), t15.get("generatedAt"), t15["items"][0]["name"], t15["items"][0]["btc"], st15[0]["btc"]))

        # ---------- 3. 아이디 만들기 입장 + 서버 연결 ----------
        enter_as(a, "비트코이너")
        sa = wait_online(a)
        log("A 아이디 만들기 입장 · 방 연결", sa["net"]["status"] == "online",
            "room=%s count=%s cap=%s nick=%s" % (sa["net"]["room"], sa["net"]["count"], sa["net"]["cap"], sa["me"]["nick"]))
        time.sleep(1.0)
        a.screenshot(path=os.path.join(args.out, "03-plaza-a.png"))

        # ---------- 3b. 후원 버튼 → 투네이션 링크 ----------
        a.wait_for_selector("#donateBtn", timeout=5000)
        a.click("#donateBtn")
        a.wait_for_selector("#donateWrap.open", timeout=5000)
        donate = a.evaluate("() => { const g=document.getElementById('donateGo'); return {href:g.getAttribute('href'), target:g.getAttribute('target'), rel:g.getAttribute('rel'), text:g.textContent, btn:document.getElementById('donateBtn').textContent, url:document.getElementById('donateUrl').textContent}; }")
        a.click("#donateCopy")
        time.sleep(0.5)
        toast_txt = a.inner_text("#toast")
        donate_ok = (donate["href"] == "https://tonation.me/tonate/hodlplaza" and donate["target"] == "_blank"
                     and "noopener" in (donate["rel"] or "") and "tonation.me/tonate/hodlplaza" in donate["url"])
        log("후원 버튼 → 투네이션 링크",
            donate_ok, "href=%s target=%s btn=%s go=%s copy_toast=%r" % (donate["href"], donate["target"], donate["btn"], donate["text"], toast_txt.strip()[:40]))
        a.screenshot(path=os.path.join(args.out, "03b-donate.png"))
        a.click("#donateClose")
        a.wait_for_selector("#donateWrap:not(.open)", state="attached", timeout=3000)

        # ---------- 4. 두 번째 탭 ----------
        b = open_page(ctx, args.base, "B", sink)
        enter_guest(b)
        sb = wait_online(b)
        sb = wait_state(b, lambda s: len(s["others"]) >= 1, 15, "B sees A")
        sa = wait_state(a, lambda s: len(s["others"]) >= 1, 15, "A sees B")
        log("같은 방 · 서로 보임 (멀티플레이)",
            sa["net"]["room"] == sb["net"]["room"] and len(sa["others"]) == 1 and len(sb["others"]) == 1,
            "room=%s A_others=%s B_others=%s" % (sa["net"]["room"], [o["nick"] for o in sa["others"]], [o["nick"] for o in sb["others"]]))
        time.sleep(0.6)
        b.screenshot(path=os.path.join(args.out, "04-two-players.png"))

        # ---------- 5. 이동 동기화 ----------
        before = list(state(b)["others"])[0]
        a.click("#stage canvas", position={"x": 195, "y": 300})
        a.keyboard.down("w")
        time.sleep(1.2)
        a.keyboard.up("w")
        time.sleep(0.9)
        after = list(state(b)["others"])[0]
        moved = abs(after["x"] - before["x"]) + abs(after["z"] - before["z"])
        log("A 이동이 B 화면에 반영", moved > 0.8,
            "before=(%s,%s) after=(%s,%s) moved=%.2f" % (before["x"], before["z"], after["x"], after["z"], moved))

        # ---------- 5b. 뒤로 가기 = 후진(180도 회전 안 함) ----------
        a.keyboard.down("s")
        time.sleep(0.35)
        rev_state = state(a)
        a.keyboard.up("s")
        time.sleep(0.3)
        log("뒤로 이동 시 후진 (회전 없음)", rev_state["me"]["reversing"] is True, "reversing=%s heading=%s" % (rev_state["me"]["reversing"], rev_state["me"]["heading"]))
        a.screenshot(path=os.path.join(args.out, "05-moved.png"))

        # ---------- 6. 채팅 ----------
        msg = "안녕하세요! 멀티 채팅"
        a.click("#chatInput")
        a.fill("#chatInput", msg)
        a.press("#chatInput", "Enter")
        sb = wait_state(b, lambda s: any(o["bubble"] for o in s["others"]), 10, "B bubble")
        bubble_nick = [o["nick"] for o in sb["others"] if o["bubble"]]
        b_log = b.inner_text("#chatLog")
        b.screenshot(path=os.path.join(args.out, "06-chat-bubble.png"))
        log("채팅 → 상대 말풍선·로그", bool(bubble_nick) and msg in b_log, "from=%s log_has=%s" % (bubble_nick, msg in b_log))

        # ---------- 7. 경마장 (20초 이내 경주) ----------
        seen = []
        race_started = None
        race_end = None
        t0 = time.time()
        while time.time() - t0 < 32:
            r = state(a)["race"]
            if not seen or seen[-1] != r["state"]:
                seen.append(r["state"])
                if r["state"] == "racing":
                    race_started = time.time()
                if r["state"] == "finished" and race_started:
                    race_end = time.time()
                    break
            time.sleep(0.25)
        race_ok = race_started is not None and race_end is not None and (race_end - race_started) <= 20
        log("경마장 경주 진행 · 20초 이내", race_ok,
            "states=%s race_sec=%s horses=%s winner=%s" % (seen, None if not (race_started and race_end) else round(race_end - race_started, 1), state(a)["race"]["horses"], state(a)["race"]["winner"]))

        # ---------- 8. 채굴장 해시레이트 상승 ----------
        h1 = state(a)["mining"]["hash"]
        time.sleep(2.6)
        h2 = state(a)["mining"]["hash"]
        log("채굴장 해시레이트 계속 상승", h2 > h1, "%.2f → %.2f TH/s" % (h1, h2))

        # ---------- 9. 노래 4버튼 (페이지 내 합성 재생) ----------
        a.click('.trackBtn[data-track="goingup"]')
        time.sleep(0.5)
        m1 = state(a)["music"]
        a.click('.trackBtn[data-track="worship"]')
        time.sleep(0.4)
        m2 = state(a)["music"]
        a.click('.trackBtn[data-track="worship"]')
        time.sleep(0.3)
        m3 = state(a)["music"]
        log("노래 4버튼 페이지 내 재생·전환·정지",
            m1["on"] and m1["track"] == "goingup" and m1["ctx"] == "running"
            and m2["on"] and m2["track"] == "worship" and (not m3["on"]),
            "m1=%s m2=%s m3=%s" % (m1, m2, m3))
        yt_iframes = a.locator("iframe").count()
        log("외부 YouTube/iframe 없음", yt_iframes == 0, "iframes=%d" % yt_iframes)

        # ---------- 10. 프레임/오류 ----------
        time.sleep(1.5)
        s = state(a)
        log("렌더 루프 동작 (FPS)", s["fps"] >= 1, "fps=%s (소프트웨어 렌더 기준)" % s["fps"])
        hard = [c for c in sink if c[1] in ("error", "pageerror")]
        log("콘솔/페이지 오류 0건", len(hard) == 0, json.dumps(hard[:6], ensure_ascii=False))

        ctx.close()
        browser.close()

    return finish()


def run_capacity(browser, ctx, sink, args):
    pages = []
    for i, nick in enumerate(["첫째", "둘째", "셋째"]):
        pg = open_page(ctx, args.base, nick, sink)
        enter_as(pg, nick)
        wait_online(pg)
        time.sleep(0.6)
        pages.append(state(pg))
        pg.screenshot(path=os.path.join(args.out, "room-overflow-%d.png" % (i + 1)))
    rooms = [p["net"]["room"] for p in pages]
    caps = [p["net"]["cap"] for p in pages]
    log("정원 2 · 3명째 자동 새 방 배정", rooms[0] == rooms[1] and rooms[2] != rooms[0] and caps[0] == 2,
        "rooms=%s caps=%s counts=%s" % (rooms, caps, [p["net"]["count"] for p in pages]))
    hard = [c for c in sink if c[1] in ("error", "pageerror")]
    log("콘솔/페이지 오류 0건 (정원 테스트)", len(hard) == 0, json.dumps(hard[:4], ensure_ascii=False))


def finish():
    ok = all(r["ok"] for r in results)
    print("\n" + json.dumps({"ok": ok, "results": results}, ensure_ascii=False, indent=1))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
