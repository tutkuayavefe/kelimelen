#!/usr/bin/env python3
"""
Unicode normalizer - Convert decomposed Turkish İ to precomposed form
Uses NFC (Canonical Decomposition) normalization
"""

import re
import unicodedata

WORD_FILES = {
    5: "/Users/tutku/my-web-app/src/data/words/words5.ts",
    6: "/Users/tutku/my-web-app/src/data/words/words6.ts",
    7: "/Users/tutku/my-web-app/src/data/words/words7.ts",
    8: "/Users/tutku/my-web-app/src/data/words/words8.ts",
    9: "/Users/tutku/my-web-app/src/data/words/words9.ts",
    10: "/Users/tutku/my-web-app/src/data/words/words10.ts",
}

def normalize_file(file_path, letter_count):
    """Normalize Unicode in a TypeScript word file"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find all answer values
    pattern = r'answer: "([^"]*)"'
    
    def normalize_word(match):
        word = match.group(1)
        # Normalize to NFC form (precomposed characters)
        normalized = unicodedata.normalize('NFC', word)
        return f'answer: "{normalized}"'
    
    new_content = re.sub(pattern, normalize_word, content)
    
    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        return True
    return False

def main():
    print("🔄 Unicode Normalizer (NFC Form)")
    print("=" * 60)
    
    normalized_count = 0
    for letter_count in sorted(WORD_FILES.keys()):
        file_path = WORD_FILES[letter_count]
        print(f"\n📋 {letter_count} harfli dosya normalleştiriliyor...")
        
        if normalize_file(file_path, letter_count):
            normalized_count += 1
            print(f"  ✓ Normalleştirildi")
        else:
            print(f"  ✓ Zaten normalleştirilmiş")
    
    print(f"\n{'='*60}")
    print(f"✅ Tamamlandı!")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    main()
