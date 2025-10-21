from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    page = browser.new_page()
    page.goto("http://localhost:9002/dashboard")

    # Espera a que la tarjeta de StatsBomb sea visible
    page.wait_for_selector('text="Competiciones de StatsBomb"')

    page.screenshot(path="jules-scratch/verification/dashboard.png")
    browser.close()

with sync_playwright() as playwright:
    run(playwright)
