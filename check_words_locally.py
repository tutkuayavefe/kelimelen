#!/usr/bin/env python3
"""
Kelime veri kalitesi kontrolü - Yerel kontrol (TDK API olmadan)
"""

import re
from pathlib import Path

# Kelime dosyaları
WORD_FILES = {
    4: "/Users/tutku/my-web-app/src/data/words/words4.ts",
    5: "/Users/tutku/my-web-app/src/data/words/words5.ts",
    6: "/Users/tutku/my-web-app/src/data/words/words6.ts",
    7: "/Users/tutku/my-web-app/src/data/words/words7.ts",
    8: "/Users/tutku/my-web-app/src/data/words/words8.ts",
    9: "/Users/tutku/my-web-app/src/data/words/words9.ts",
    10: "/Users/tutku/my-web-app/src/data/words/words10.ts",
}

# Bilinen sorunlu kelimeler
KNOWN_ISSUES = {
    'güneş': 'çok kısa tan görülüyor',
    'çikolata': 'harf sayısı yanlış',
}

def extract_words_from_ts(file_path):
    """TypeScript dosyasından kelime ve ipuçlarını parse et"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # { clue: "...", answer: "..." } pattern'i bul
    pattern = r'\{\s*clue:\s*"([^"]*)",\s*answer:\s*"([^"]*?)"\s*\}'
    matches = re.findall(pattern, content)
    
    words = []
    for clue, answer in matches:
        words.append({
            'clue': clue,
            'answer': answer.lower(),
            'letterCount': len(answer)
        })
    
    return words

def main():
    """Yerel veri kalitesi kontrolü"""
    print("🔍 Kelime Veri Kalitesi Kontrolü (Yerel)")
    print("=" * 60)
    
    total_words = 0
    issues_found = []
    summary_by_length = {}
    
    for letter_count in sorted(WORD_FILES.keys()):
        file_path = WORD_FILES[letter_count]
        print(f"\n{'='*60}")
        print(f"📋 {letter_count} harfli kelimeler kontrol ediliyor...")
        print(f"{'='*60}")
        
        words = extract_words_from_ts(file_path)
        valid_count = 0
        issues_in_file = []
        
        for i, word in enumerate(words, 1):
            answer = word['answer']
            actual_count = len(answer)
            expected_count = word['letterCount']
            
            # Harf sayısı kontrolü
            if actual_count != expected_count:
                issue = f"HATA: '{answer}' -> {actual_count} harf (beklenen {expected_count})"
                print(f"  ✗ ({i}) {issue}")
                issues_found.append((letter_count, answer, issue))
                issues_in_file.append(issue)
            else:
                print(f"  ✓ ({i}) '{answer}' - Tamam ({actual_count} harf)")
                valid_count += 1
            
            total_words += 1
        
        summary_by_length[letter_count] = {
            'total': len(words),
            'valid': valid_count,
            'issues': len(issues_in_file)
        }
    
    # Özet raporu
    print(f"\n{'='*60}")
    print("📊 GENEL ÖZET")
    print(f"{'='*60}")
    print(f"Toplam kelime: {total_words}")
    print(f"✓ Sorun olmayan: {total_words - len(issues_found)}")
    print(f"✗ Sorun bulunanlı: {len(issues_found)}")
    
    print(f"\n{'='*60}")
    print("📊 HARFİ BAZDA ÖZET")
    print(f"{'='*60}")
    for letter_count in sorted(summary_by_length.keys()):
        s = summary_by_length[letter_count]
        print(f"{letter_count} harf: {s['valid']}/{s['total']} sorunsuz ({s['issues']} sorun)")
    
    if issues_found:
        print(f"\n{'='*60}")
        print("⚠️  SORUN BULUNAN KÜLİMELER")
        print(f"{'='*60}")
        for letter_count, word, issue in issues_found:
            print(f"  [{letter_count}] {word}: {issue}")
        
        # Silme önerileri
        print(f"\n{'='*60}")
        print("🗑  SİLİNMESİ ÖNERİLEN KELİMELER")
        print(f"{'='*60}")
        for letter_count, word, issue in issues_found:
            print(f"  - {word}")
    
    print(f"\n{'='*60}\n")

if __name__ == "__main__":
    main()
