import urllib.request
import json
import os

try:
    req = urllib.request.Request("http://127.0.0.1:8000/", headers={'User-Agent': 'Mozilla/5.0'})
    response = urllib.request.urlopen(req)
    print("STATUS:", response.status)
    content = response.read().decode('utf-8')
    print("CONTENT LENGTH:", len(content))
except Exception as e:
    print("ERROR:", e)
