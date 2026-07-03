from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        # Capture console messages
        page.on("console", lambda msg: print(f"CONSOLE [{msg.type}]: {msg.text}"))
        page.on("pageerror", lambda err: print(f"ERROR: {err}"))
        
        print("Navigating to http://127.0.0.1:8000/ ...")
        try:
            page.goto("http://127.0.0.1:8000/", wait_until="networkidle")
        except Exception as e:
            print(f"NAVIGATION ERROR: {e}")
            
        page.wait_for_timeout(3000)
        
        root_html = page.evaluate("document.getElementById('root')?.innerHTML")
        if not root_html:
            print("ROOT IS EMPTY!")
        else:
            print("ROOT HAS CONTENT:", len(root_html), "bytes")
            
        browser.close()

if __name__ == "__main__":
    run()
