#!/usr/bin/env python3
"""보고용 스크린샷 캡처 (모바일 390x844 · WebGL 표준 브라우저)
사용: python3 test/capture.py --base http://127.0.0.1:8080 --tag muse
"""
import argparse
import os
import time

from playwright.sync_api import sync_playwright

VIEWPORT = {"width": 390, "height": 844}
UA = ("Mozilla/5.0 (Linux; Android 13; SM-G991N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/122.0 Mobile Safari/537.36")
ARGS = ["--no-proxy-server", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def wait_online(pg):
    for _ in range(150):
        s = pg.evaluate("() => window.__plaza.state()")
        if s["net"]["status"] == "online":
            return s
        time.sleep(0.2)
    return pg.evaluate("() => window.__plaza.state()")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8080")
    ap.add_argument("--tag", default="muse")
    ap.add_argument("--out", default="shots")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    out = lambda n: os.path.join(args.out, "%s-%s.png" % (n, args.tag))
    console = []

    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, args=ARGS)
        ctx = b.new_context(viewport=VIEWPORT, device_scale_factor=2, is_mobile=True,
                            has_touch=True, user_agent=UA, locale="ko-KR")
        a = ctx.new_page()
        a.on("console", lambda m: console.append((m.type, m.text[:200])))
        a.on("pageerror", lambda e: console.append(("pageerror", str(e)[:300])))
        a.goto(args.base + "/", wait_until="domcontentloaded")
        a.wait_for_function("() => !!window.__plaza", timeout=30000)
        time.sleep(2.0)
        a.screenshot(path=out("01-entry"))

        # 두 명 입장
        a.click("#guestBtn")
        wait_online(a)
        b2 = ctx.new_page()
        b2.goto(args.base + "/", wait_until="domcontentloaded")
        b2.wait_for_function("() => !!window.__plaza", timeout=30000)
        time.sleep(1.0)
        b2.click("#makeIdBtn"); b2.fill("#idInput", "사토시"); b2.click("#idEnterBtn")
        wait_online(b2)
        time.sleep(1.2)
        a.screenshot(path=out("02-plaza-two"))

        # 전광판 (서쪽 큰 시세판 쪽으로)
        a.evaluate("() => window.__plaza.teleport(-14, 2)")
        a.click('.viewBtn[data-view="first"]')
        a.evaluate("() => window.__plaza.face(-Math.PI/2)")
        time.sleep(1.8)
        a.screenshot(path=out("03-billboard"))
        a.click('.viewBtn[data-view="third"]')

        # 경마장 관중석 쪽 (1인칭으로 트랙 바라보기)
        a.evaluate("() => window.__plaza.teleport(0, 52)")
        a.click('.viewBtn[data-view="first"]')
        a.evaluate("() => window.__plaza.face(Math.PI)")
        time.sleep(1.8)
        a.screenshot(path=out("04-racetrack"))

        # 채굴장 (해시레이트 보드 쪽)
        a.evaluate("() => window.__plaza.teleport(44, -2)")
        a.evaluate("() => window.__plaza.face(Math.PI)")
        time.sleep(1.8)
        a.screenshot(path=out("05-mining"))

        # 보유 순위 TOP 15 (동쪽 광장 · 서쪽에서 동쪽 보드 바라보기)
        a.evaluate("() => window.__plaza.teleport(19, 11)")
        a.click('.viewBtn[data-view="third"]')
        a.evaluate("() => window.__plaza.face(Math.PI/2)")
        time.sleep(1.8)
        a.screenshot(path=out("06-top15"))

        # US / JP 언어
        b2.click('.langBtn[data-lang="us"]'); time.sleep(1.5)
        b2.screenshot(path=out("07-plaza-us"))
        b2.click('.langBtn[data-lang="jp"]'); time.sleep(1.5)
        b2.screenshot(path=out("08-plaza-jp"))

        hard = [c for c in console if c[0] in ("error", "pageerror")]
        print("capture done; errors=", hard[:3])
        b.close()


if __name__ == "__main__":
    main()
