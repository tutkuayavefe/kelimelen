#!/usr/bin/env python3
"""
TDK API ile Kelime Oyunu kelimelerini verify et
"""

import json
import re
import time
import requests

# TDK API endpoint
TDK_API = "https://sozluk.gov.tr/gts"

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

def check_word_in_tdk(word):
    """TDK API'nde kelimeyi kontrol et"""
    try:
        response = requests.get(f"{TDK_API}?ara={word}", timeout=5)
        if response.status_code == 200:
            data = response.json()
            return len(data) > 0
        return False
    except Exception as e:
        return None

def main():
    """Tüm kelimeleri verify et"""
    print("🔍 TDK Kelime Doğrulama Aracı")
    print("=" * 60)
    
    results = {}
    total_words = 0
    valid_words = 0
    invalid_list = []
    
    for letter_count in sorted(WORD_FILES.keys()):
        file_path = WORD_FILES[letter_count]
        print(f"\n{'='*60}")
        print(f"📋 {letter_count} harfli kelimeler kontrol ediliyor...")
        print(f"{'='*60}")
        
        words = extract_words_from_ts(file_path)
        valid = []
        invalid = []
        
        for i, word in enumerate(words, 1):
            answer = word['answer']
            actual_count = len(answer)
            
            # Harf sayısı kontrolü
            if actual_count != letter_count:
                print(f"  ✗ ({i}) '{answer}' - HATA: {letter_count} harfli olması lazım ama {actual_count} harfli")
                invalid.append(word)
                invalid_list.append(answer)
                continue
            
            # TDK'de kontrol et
            is_valid = check_word_in_tdk(answer)
            
            if is_valid is None:
                print(f"  ? ({i}) '{answer}' - Kontrol edilemedi (API hatası)")
                valid.append(word)  # Şüpheliyse kalsın
            elif is_valid:
                print(f"  ✓ ({i}) '{answer}' - Geçerli")
                valid.append(word)
                valid_words += 1
            else:
                print(f"  ✗ ({i}) '{answer}' - TDK'de bulunamadı")
                invalid.append(word)
                invalid_list.append(answer)
            
            total_words += 1
            time.sleep(0.2)  # API rate limit
        
        results[letter_count] = {'valid': len(valid), 'invalid': len(invalid), 'total': len(words)}
    
    # Özet
    print(f"\n{'='*60}")
    print("📊 ÖZET")
    print(f"{'='*60}")
    print(f"Toplam kontrol edilen kelimeler: {total_words}")
    print(f"Geçerli kelimeler: {valid_words}")
    print(f"İşaretlenmiş kelimeler: {len(invalid_list)}")
    
    if invalid_list:
        print(f"\n⚠️  SİLİNMESİ ÖNERİLEN KELİMELER:")
        for word in sorted(set(invalid_list)):
            print(f"  - {word}")
    
    print(f"\n{'='*60}")
    for letter_count in sorted(results.keys()):
        r = results[letter_count]
        print(f"{letter_count} harf: {r['valid']}/{r['total']} geçerli")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    main()
