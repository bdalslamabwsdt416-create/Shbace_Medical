#!/usr/bin/env python3
"""Isolated Chromium smoke tests for the SHBACE 'to me' PWA.

The test context uses a fresh browser profile and synthetic onboarding state.
Only the offline-setup bootstrap request is stubbed so CI does not download
the user's full offline package; the real app scripts, data and UI still load.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE_URL = os.environ.get("SHBACE_BASE_URL", "http://127.0.0.1:8765/")
RESULTS = Path(os.environ.get("SHBACE_BROWSER_RESULTS", "browser-test-results"))
RESULTS.mkdir(parents=True, exist_ok=True)

page_errors: list[str] = []
console_errors: list[str] = []
request_failures: list[str] = []
metrics: dict[str, object] = {}

def main() -> None:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=1,
            reduced_motion="reduce",
        )
        context.add_init_script(
            """
            (() => {
              try {
                localStorage.setItem('shbace_startup_splash_enabled_v1', '0');
                localStorage.setItem('shbace_onboarding_v3_complete', '1');
                localStorage.setItem('shbace_onboarding_v3_grade', '5');
              } catch (_) {}
            })();
            """
        )
        page = context.new_page()
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.on(
            "console",
            lambda message: console_errors.append(message.text)
            if message.type == "error" else None,
        )
        page.on(
            "requestfailed",
            lambda request: request_failures.append(
                f"{request.method} {request.url}: {request.failure}"
            ),
        )

        def skip_offline_setup(route) -> None:
            route.fulfill(
                status=200,
                content_type="application/javascript; charset=utf-8",
                body=(
                    "window.__SHBACE_OFFLINE_V2__=true;"
                    "window.__SHBACE_OFFLINE_BOOT_PROMISE__=Promise.resolve(true);"
                ),
            )

        # Test-only bootstrap bypass. No application cache, IndexedDB, updater,
        # package manifest or student storage is modified by this stub.
        page.route("**/js/29-offline-setup.js*", skip_offline_setup)

        try:
            page.goto(BASE_URL, wait_until="domcontentloaded", timeout=45_000)
            page.wait_for_function(
                "window.__shbBooted === true",
                timeout=90_000,
            )
            app_shell = page.locator("#phoneContent .app-shell")
            expect(app_shell).to_be_visible(timeout=30_000)
            # A hidden-splash launch still uses a temporary opaque entry veil.
            # Wait for its portal hand-off to finish before judging first paint.
            page.wait_for_function(
                "() => { const splash=document.getElementById('startupSplash');"
                "return !splash || !splash.isConnected; }",
                timeout=20_000,
            )
            expect(page.locator("#shb-boot-failure")).to_have_count(0)
            expect(page.locator("#phoneContent .app-shell")).to_be_visible()
            expect(page.locator("#phoneContent .phone-appbar")).to_be_visible(timeout=10_000)
            # Let the portal dissolve finish after the veil node is removed.
            page.wait_for_timeout(900)
            metrics["boot"] = page.evaluate(
                """() => {
                  const n = performance.getEntriesByType('navigation')[0];
                  return {
                    booted: window.__shbBooted === true,
                    domContentLoaded: n ? n.domContentLoadedEventEnd : null,
                    loadEventEnd: n ? n.loadEventEnd : null,
                    appShellCount: document.querySelectorAll('#phoneContent .app-shell').length
                  };
                }"""
            )
            page.screenshot(
                path=str(RESULTS / "home-mobile-390x844.png"),
                full_page=False,
            )

            # Drawer: initial semantics, dialog semantics, focus entry, Escape,
            # and focus restoration to the exact trigger.
            menu = page.get_by_role("button", name="Open menu")
            expect(menu).to_have_attribute("aria-controls", "drawer")
            expect(menu).to_have_attribute("aria-expanded", "false")
            expect(menu).to_have_attribute("aria-haspopup", "dialog")
            menu.click()
            drawer = page.locator("#drawer")
            expect(drawer).to_have_class("drawer open")
            expect(drawer).to_have_attribute("role", "dialog")
            expect(drawer).to_have_attribute("aria-modal", "true")
            expect(drawer).to_have_attribute("aria-label", "Navigation menu")
            page.wait_for_function(
                "() => { const d=document.getElementById('drawer');"
                "return !!(d && d.contains(document.activeElement)); }",
                timeout=5_000,
            )
            expect(menu).to_have_attribute("aria-expanded", "true")
            # Verify the actual keyboard loop at both ends of the drawer.
            page.evaluate(
                """() => {
                  const d=document.getElementById('drawer');
                  const f=Array.from(d.querySelectorAll(
                    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
                  )).filter(e => e.getClientRects().length && e.tabIndex >= 0);
                  if (f.length < 2) throw new Error('Drawer needs at least two focusable controls');
                  f[0].focus();
                }"""
            )
            page.keyboard.press("Shift+Tab")
            page.wait_for_function(
                """() => {
                  const d=document.getElementById('drawer');
                  const f=Array.from(d.querySelectorAll(
                    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
                  )).filter(e => e.getClientRects().length && e.tabIndex >= 0);
                  return f.length >= 2 && document.activeElement === f[f.length - 1];
                }""",
                timeout=5_000,
            )
            page.keyboard.press("Tab")
            page.wait_for_function(
                """() => {
                  const d=document.getElementById('drawer');
                  const f=Array.from(d.querySelectorAll(
                    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
                  )).filter(e => e.getClientRects().length && e.tabIndex >= 0);
                  return f.length >= 2 && document.activeElement === f[0];
                }""",
                timeout=5_000,
            )
            page.screenshot(
                path=str(RESULTS / "drawer-open-mobile-390x844.png"),
                full_page=False,
            )
            page.keyboard.press("Escape")
            page.wait_for_function(
                "() => { const d=document.getElementById('drawer');"
                "return !!d && !d.classList.contains('open'); }",
                timeout=5_000,
            )
            expect(menu).to_have_attribute("aria-expanded", "false")
            expect(menu).to_be_focused(timeout=5_000)

            # Search: verify the real route, search field and result container.
            page.locator('.app-nav button[data-p="search"]').click()
            search = page.locator("#gSearch")
            expect(search).to_be_visible(timeout=10_000)
            results = page.locator("#gResults")
            expect(results).to_be_visible()
            search.fill("coarctation")
            expect(search).to_have_value("coarctation")
            # Search updates are intentionally debounced; verify filtered output,
            # not just that the input echoed the text.
            page.wait_for_function(
                """() => {
                  const r=document.getElementById('gResults');
                  return !!r && (!!r.querySelector('.qreact') ||
                    (!!r.querySelector('.setcard h3') &&
                    /No results for/.test(r.querySelector('.setcard h3').textContent)));
                }""",
                timeout=5_000,
            )
            metrics["search_result"] = page.locator("#gResults").inner_text()
            page.screenshot(
                path=str(RESULTS / "search-mobile-390x844.png"),
                full_page=False,
            )

            # Quiz: verify the actual setup screen is reachable after Search.
            page.locator('.app-nav button[data-p="quiz"]').click()
            expect(page.locator("#phoneContent h1").filter(has_text="Quiz mode")).to_be_visible(
                timeout=10_000
            )
            page.screenshot(
                path=str(RESULTS / "quiz-mobile-390x844.png"),
                full_page=False,
            )

            # Responsive floor: capture one meaningful app screen at each size
            # and fail on document-level horizontal overflow.
            for name, width, height in (
                ("phone", 390, 844),
                ("tablet", 768, 1024),
                ("desktop", 1365, 900),
            ):
                page.set_viewport_size({"width": width, "height": height})
                page.wait_for_timeout(150)
                dimensions = page.evaluate(
                    """() => ({
                      viewport: window.innerWidth,
                      document: document.documentElement.scrollWidth,
                      body: document.body ? document.body.scrollWidth : null
                    })"""
                )
                metrics[f"responsive_{name}"] = dimensions
                if dimensions["document"] > dimensions["viewport"] + 2:
                    raise AssertionError(
                        f"Horizontal overflow at {name}: {dimensions}"
                    )
                page.screenshot(
                    path=str(RESULTS / f"quiz-{name}-{width}x{height}.png"),
                    full_page=False,
                )

            if page_errors:
                raise AssertionError(
                    "Uncaught browser exceptions:\n" + "\n".join(page_errors)
                )
            metrics["status"] = "passed"
        finally:
            (RESULTS / "browser-diagnostics.json").write_text(
                json.dumps(
                    {
                        "metrics": metrics,
                        "page_errors": page_errors,
                        "console_errors": console_errors,
                        "request_failures": request_failures,
                    },
                    indent=2,
                ),
                encoding="utf-8",
            )
            browser.close()

    print("SHBACE to-me Chromium smoke tests passed.")
    print(json.dumps(metrics, indent=2))

if __name__ == "__main__":
    main()
