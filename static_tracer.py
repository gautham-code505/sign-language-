import re
import os

visited = set()
base_dir = r"c:\Users\Admin\OneDrive\Documents\hackhazard\new\frontend\js"

def trace(file_path):
    if file_path in visited:
        return
    visited.add(file_path)
    
    if not os.path.exists(file_path):
        print("MISSING FILE:", file_path)
        return
        
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
        
    imports = re.findall(r'from\s+[\'"]([^\'"]+)[\'"]', content)
    imports += re.findall(r'import\s+[\'"]([^\'"]+)[\'"]', content) # dynamic or side-effect imports
    
    for imp in imports:
        if imp.startswith('./') or imp.startswith('../'):
            dir_name = os.path.dirname(file_path)
            next_file = os.path.normpath(os.path.join(dir_name, imp))
            trace(next_file)

print("Tracing dependencies from app.js...")
trace(os.path.join(base_dir, "app.js"))
print("Done tracing!")
