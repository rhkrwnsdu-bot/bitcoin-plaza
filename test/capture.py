#!/usr/bin/env python3
"""보고용 스크린샷 캡처 (모바일 390x844 · WebGL 없이)
사용: python3 test/capture.py --base http://127.0.0.1:8080 --tag v3
"""
import argparse
import os
import time

from playwright.sync_api import sync_playwright

VIEWPORT = {"width": 390, "height": 844}
UA = ("Mozilla/5.0 (Linux; Android 13; SM-G991N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/122.0 Mobile Safari/537.36")


def enter(ctx, base, nick, console):
    pg = ctx.new_page()
    pg.on("console", lambda m: console.append((m.type, m.text)))
    pg.on("pageerror", lambda e: console.append(("pageerror", str(e))))
    pg.goto(base + "/", wait_until="domcontentloaded")
    pg.wait_for_function("() => !!window.__plaza", timeout=15000)
    pg.fill("#nickInput", nick)
    pg.click("#enterBtn")
    for _ in range(120):
        s = pg.evaluate("() => window.__plaza.state()")
        if s["net"]["status"] == "online":
            return pg, s
        time.sleep(0.2)
    return pg, pg.evaluate("() => window.__plaza.state()")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8080")
    ap.add_argument("--tag", default="v3")
    ap.add_argument("--out", default="shots")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    console = []
    tag = args.tag

    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-proxy-server"])
        ctx = b.new_context(viewport=VIEWPORT, device_scale_factor=2, is_mobile=True,
                            has_touch=True, user_agent=UA, locale="ko-KR")

        # 1) 입장 화면
        a = ctx.new_page()
        a.on("pageerror", lambda e: console.append(("pageerror", str(e))))
        a.goto(args.base + "/", wait_until="domcontentloaded")
        a.wait_for_function("() => !!window.__plaza")
        time.sleep(2.0)
        a.screenshot(path=os.path.join(args.out, f"entry-{tag}.png"))

        # 2) 입장 + 다른 사람 + 채팅
        a.fill("#nickInput", "비트코이너-4821")
        a.click("#enterBtn")
        time.sleep(2.0)
        a.screenshot(path=os.path.join(args.out, f"plaza-solo-{tag}.png"))

        b2, sb = enter(ctx, args.base, "사토시", console)
        time.sleep(1.5)
        # 두 사람이 서로 보이게 자리 잡기
        a.evaluate("() => window.__plaza.walk(0, 760)")
        b2.evaluate("() => window.__plaza.walk(-90, 700)")
        time.sleep(1.2)
        a.evaluate("() => window.__plaza.look(0.12, -0.22)")
        b2.evaluate("() => window.__plaza.look(-0.15, -0.22)")
        time.sleep(0.8)
        b2.screenshot(path=os.path.join(args.out, f"plaza-two-{tag}.png"))

        a.click("#chatBtn")
        a.fill("#chatInput", "안녕하세요! 비트코인 광장 🔥")
        a.press("#chatInput", "Enter")
        time.sleep(0.7)
        b2.screenshot(path=os.path.join(args.out, f"chat-bubble-{tag}.png"))

        time.sleep(1.2)
        a.click("#langBtn")
        time.sleep(0.8)
        a.screenshot(path=os.path.join(args.out, f"plaza-en-{tag}.png"))
        a.click("#langBtn")
        time.sleep(0.4)

        a.evaluate("() => window.__plaza.look(0.0, -0.22)")
        time.sleep(0.6)
        a.screenshot(path=os.path.join(args.out, f"billboard-{tag}.png"))
        sa = a.evaluate("() => window.__plaza.state()")
        sb2 = b2.evaluate("() => window.__plaza.state()")
        print("A:", sa["net"], "others:", [o["nick"] for o in sa["others"]])
        print("B:", sb2["net"], "others:", [o["nick"] for o in sb2["others"]])
        print("led:", sa["led"])
        print("errors:", [c for c in console if c[0] in ("error", "pageerror")][:5])
        b.close()


if __name__ == "__main__":
    main()
