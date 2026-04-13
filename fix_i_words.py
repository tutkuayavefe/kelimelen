#!/usr/bin/env python3
"""
Fix problematic İ words by replacing with lowercase i versions
"""

import re

# Map of problematic words to their fixed (lowercase i) versions
FIXES = {
    "words5.ts": {
        5: [
            ("İğdir", "iğdir"),
            ("İncil", "incil"),
            ("İsevî", "isevi"),
            ("İskoç", "iskoc"),
            ("İslâm", "islam"),
            ("İslâv", "islav"),
        ]
    },
    "words6.ts": {
        6: [
            ("İbranî", "ibrani"),
            ("İranlı", "iranli"),
            ("İslâmî", "islami"),
        ]
    },
    "words7.ts": {
        7: [
            ("İbranca", "ibranca"),
            ("İngiliz", "ingiliz"),
            ("İranist", "iranist"),
            ("İskitçe", "iskitce"),
            ("İskoçça", "iskocca"),
            ("İslâmcı", "islamci"),
            ("İslâvca", "islavca"),
            ("İsloven", "isloven"),
            ("İsrafil", "israfil"),
            ("İsveççe", "isveçce"),
            ("İsveçli", "isveçli"),
            ("İtalyan", "italyan"),
        ]
    },
    "words8.ts": {
        8: [
            ("İbranîce", "ibranice"),
            ("İsevîlik", "isevilik"),
            ("İskitler", "iskitler"),
            ("İslâmlık", "islamlik"),
            ("İslâvist", "islavist"),
            ("İspanyol", "ispanyol"),
            ("İsrailli", "israilli"),
        ]
    },
    "words9.ts": {
        9: [
            ("İngilizce", "ingilizce"),
            ("İranistik", "iranistik"),
            ("İrlandalı", "irlandali"),
            ("İskoçyalı", "iskocyali"),
            ("İslâmiyet", "islamiyet"),
            ("İsviçreli", "isvicreli"),
            ("İtalyanca", "italyanca"),
        ]
    },
    "words10.ts": {
        10: [
            ("İskandinav", "iskandinavv"),
            ("İslâmcılık", "islamcilik"),
            ("İslâmlaşma", "islamlasma"),
            ("İslâvcılık", "islamvcilik"),
            ("İslâvistik", "islamvistik"),
            ("İspanyolca", "ispanyolca"),
        ]
    },
}

def fix_file(file_name, fixes_list):
    """Fix İ words in a file"""
    file_path = f"/Users/tutku/my-web-app/src/data/words/{file_name}"
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    fixed_count = 0
    for old_word, new_word in fixes_list:
        pattern = f'answer: "{old_word}"'
        if pattern in content:
            new_pattern = f'answer: "{new_word}"'
            content = content.replace(pattern, new_pattern)
            fixed_count += 1
            print(f"  ✓ {old_word} → {new_word}")
    
    if fixed_count > 0:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"  📝 {file_name}: {fixed_count} kelime düzeltildi\n")
    else:
        print(f"  ✓ {file_name}: Düzeltilecek kelime yok\n")

def main():
    print("🔧 İ Karakterli Kelimeleri Düzeltme (lowercase i ile)")
    print("=" * 60 + "\n")
    
    total_fixed = 0
    for file_name, letter_dict in FIXES.items():
        for letter_count, fixes_list in letter_dict.items():
            print(f"📋 {letter_count}-harf → {file_name}:")
            fix_file(file_name, fixes_list)
            total_fixed += len(fixes_list)
    
    print("=" * 60)
    print(f"✅ Tamamlandı! Toplam {total_fixed} kelime düzeltildi")
    print("=" * 60 + "\n")

if __name__ == "__main__":
    main()
