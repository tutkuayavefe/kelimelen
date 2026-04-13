#!/usr/bin/env python3
"""
Sorunlu kelari kaldır (Unicode problemi olan İ karakterli kelimeler)
"""

import re

# Words to remove (as they appear in the files with capital İ)
WORDS_TO_REMOVE = [
    "İğdir", "İncil", "İsevî", "İskoç", "İslâm", "İslâv",
    "İbranî", "İranlı", "İslâmî",
    "İbranca", "İngiliz", "İranist", "İskitçe", "İskoçça", "İslâmcı", "İslâvca", "İsloven", "İsrafil", "İsveççe", "İsveçli", "İtalyan",
    "İbranîce", "İsevîlik", "İskitler", "İslâmlık", "İslâvist", "İspanyol", "İsrailli",
    "İngilizce", "İranistik", "İrlandalı", "İskoçyalı", "İslâmiyet", "İsviçreli", "İtalyanca",
    "İskandinav", "İslâmcılık", "İslâmlaşma", "İslâvcılık", "İslâvistik", "İspanyolca",
]

WORD_FILES = {
    5: "/Users/tutku/my-web-app/src/data/words/words5.ts",
    6: "/Users/tutku/my-web-app/src/data/words/words6.ts",
    7: "/Users/tutku/my-web-app/src/data/words/words7.ts",
    8: "/Users/tutku/my-web-app/src/data/words/words8.ts",
    9: "/Users/tutku/my-web-app/src/data/words/words9.ts",
    10: "/Users/tutku/my-web-app/src/data/words/words10.ts",
}

def remove_words_from_file(file_path, letter_count):
    """Dosyadan sorunlu kelimeleri kaldır"""
    with open(file_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    removed_count = 0
    filtered_lines = []
    
    for line in lines:
        should_remove = False
        for word in WORDS_TO_REMOVE:
            if f'answer: "{word}"' in line:
                removed_count += 1
                should_remove = True
                print(f"  ✗ Kaldırıldı: {word}")
                break
        
        if not should_remove:
            filtered_lines.append(line)
    
    if removed_count > 0:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.writelines(filtered_lines)
        print(f"  📝 Dosya kaydedildi: {removed_count} kelime kaldırıldı\n")
    else:
        print(f"  ✓ Bu dosyada kaldırılacak kelime yok\n")
    
    return removed_count

def main():
    print("🗑 Sorunlu Kelimeleri Kaldırma (Unicode problemi)")
    print("=" * 60)
    
    total_removed = 0
    for letter_count in sorted(WORD_FILES.keys()):
        file_path = WORD_FILES[letter_count]
        print(f"\n📋 {letter_count} harfli dosya işleniyor...")
        removed = remove_words_from_file(file_path, letter_count)
        total_removed += removed
    
    print("=" * 60)
    print(f"✅ Tamamlandı! Toplam {total_removed} kelime kaldırıldı.")
    print("=" * 60 + "\n")

if __name__ == "__main__":
    main()
