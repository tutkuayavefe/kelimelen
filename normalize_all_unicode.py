#!/usr/bin/env python3
"""
Comprehensive Unicode NFC normalizer for all word files
"""

import unicodedata
from pathlib import Path

# Ensure all Python processing is in NFC form
WORD_FILES = [
    "/Users/tutku/my-web-app/src/data/words/words4.ts",
    "/Users/tutku/my-web-app/src/data/words/words5.ts",
    "/Users/tutku/my-web-app/src/data/words/words6.ts",
    "/Users/tutku/my-web-app/src/data/words/words7.ts",
    "/Users/tutku/my-web-app/src/data/words/words8.ts",
    "/Users/tutku/my-web-app/src/data/words/words9.ts",
    "/Users/tutku/my-web-app/src/data/words/words10.ts",
]

def normalize_file_comprehensive(file_path):
    """Normalize entire file to NFC form"""
    path = Path(file_path)
    
    # Read with explicit UTF-8
    with open(path, 'r', encoding='utf-8') as f:
        original_content = f.read()
    
    # Normalize entire file to NFC
    normalized_content = unicodedata.normalize('NFC', original_content)
    
    # Write back
    with open(path, 'w', encoding='utf-8') as f:
        f.write(normalized_content)
    
    # Verify it worked
    with open(path, 'r', encoding='utf-8') as f:
        verified_content = f.read()
    
    # Double-check normalization
    verified_content = unicodedata.normalize('NFC', verified_content)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(verified_content)
    
    return normalized_content != original_content

def main():
    print("🔄 Kapsamlı Unicode NFC Normalizer")
    print("=" * 60)
    
    for file_path in WORD_FILES:
        file_name = Path(file_path).name
        print(f"\n📋 {file_name} normalleştiriliyor...")
        
        try:
            changed = normalize_file_comprehensive(file_path)
            if changed:
                print(f"  ✓ Normalleştirildi")
            else:
                print(f"  ✓ Zaten normalleştirilmiş (yine de kaydedildi)")
        except Exception as e:
            print(f"  ✗ Hata: {e}")
    
    print(f"\n{'='*60}")
    print(f"✅ Tamamlandı!")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    main()
