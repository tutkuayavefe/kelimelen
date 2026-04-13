#!/usr/bin/env python3
"""
Sorunlu İ karakterlerini normal i ile değiştir
"""

import re

# Sorunlu kelimeleri takıla listesi (dotted İ problemi)
PROBLEM_WORDS = {
    # 5 harf kategorisi
    "i̇ğdir": "iğdir",
    "i̇ncil": "incil",
    "i̇sevî": "isevi",
    "i̇skoç": "iskoc",
    "i̇slâm": "islam",
    "i̇slâv": "islav",
    # 6 harf kategorisi
    "i̇branî": "ibrani",
    "i̇ranlı": "iranli",
    "i̇slâmî": "islami",
    # 7 harf kategorisi
    "i̇branca": "ibranca",
    "i̇ngiliz": "ingiliz",
    "i̇ranist": "iranist",
    "i̇skitçe": "iskitce",
    "i̇skoçça": "iskocca",
    "i̇slâmcı": "islamci",
    "i̇slâvca": "islavca",
    "i̇sloven": "isloven",
    "i̇srafil": "israfil",
    "i̇sveççe": "isveçce",
    "i̇sveçli": "isveçli",
    "i̇talyan": "italyan",
    # 8 harf kategorisi
    "i̇branîce": "ibranice",
    "i̇sevîlik": "isevilik",
    "i̇skitler": "iskitler",
    "i̇slâmlık": "islamlik",
    "i̇slâvist": "islavist",
    "i̇spanyol": "ispanyol",
    "i̇srailli": "israilli",
    # 9 harf kategorisi
    "i̇ngilizce": "ingilizce",
    "i̇ranistik": "iranistik",
    "i̇rlandalı": "irlandali",
    "i̇skoçyalı": "iskocyali",
    "i̇slâmiyet": "islamiyet",
    "i̇sviçreli": "isvicreli",
    "i̇talyanca": "italyanca",
    # 10 harf kategorisi
    "i̇skandinav": "iskandinavv",
    "i̇slâmcılık": "islamcilik",
    "i̇slâmlaşma": "islamlasma",
    "i̇slâvcılık": "islamvcilk",
    "i̇slâvistik": "islamvistik",
    "i̇spanyolca": "ispanyolca",
}

WORD_FILES = {
    5: "/Users/tutku/my-web-app/src/data/words/words5.ts",
    6: "/Users/tutku/my-web-app/src/data/words/words6.ts",
    7: "/Users/tutku/my-web-app/src/data/words/words7.ts",
    8: "/Users/tutku/my-web-app/src/data/words/words8.ts",
    9: "/Users/tutku/my-web-app/src/data/words/words9.ts",
    10: "/Users/tutku/my-web-app/src/data/words/words10.ts",
}

def fix_words_in_file(file_path, letter_count):
    """Dosyada sorunlu kelimeleri düzelt"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    fixed_count = 0
    for problem_word, fixed_word in PROBLEM_WORDS.items():
        if problem_word in content:
            # Pattern: { clue: "...", answer: "problem_word" }
            pattern = f'answer: "{problem_word}"'
            new_pattern = f'answer: "{fixed_word}"'
            
            if pattern in content:
                content = content.replace(pattern, new_pattern)
                fixed_count += 1
                print(f"  ✓ Düzeltildi: {problem_word} → {fixed_word}")
    
    if fixed_count > 0:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"  📝 Dosya kaydedildi: {fixed_count} kelime düzeltildi\n")
    else:
        print(f"  ✓ Bu dosyada sorun yok\n")

def main():
    print("🔧 Sorunlu İ Karakterleri Düzeltme")
    print("=" * 60)
    
    for letter_count in sorted(WORD_FILES.keys()):
        file_path = WORD_FILES[letter_count]
        print(f"\n📋 {letter_count} harfli kelimeler düzeltiliyor...")
        fix_words_in_file(file_path, letter_count)
    
    print("=" * 60)
    print("✅ Tüm düzeltmeler tamamlandı!")
    print("=" * 60 + "\n")

if __name__ == "__main__":
    main()
