import urllib.request
import re

visited = set()
base = "http://127.0.0.1:8000"

def fetch_and_trace(url):
    if url in visited:
        return
    visited.add(url)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req)
        content = res.read().decode('utf-8')
        print(f"OK: {url}")
        
        imports = re.findall(r'from\s+[\'"]([^\'"]+)[\'"]', content)
        for imp in imports:
            if imp.startswith('./') or imp.startswith('../'):
                # Resolve URL simply (assumes simple structure)
                parts = url.split('/')
                parts.pop() # remove filename
                for p in imp.split('/'):
                    if p == '.':
                        continue
                    elif p == '..':
                        parts.pop()
                    else:
                        parts.append(p)
                next_url = '/'.join(parts)
                # handle ?v=4
                next_url = next_url.split('?')[0]
                fetch_and_trace(next_url)
    except Exception as e:
        print(f"ERROR fetching {url}: {e}")

fetch_and_trace(base + "/js/app.js")
