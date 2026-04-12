import re, csv, requests, time
from pathlib import Path

def parse_ts(filepath):
    text = Path(filepath).read_text(encoding="utf-8")
    pattern = r'\{\s*clue:\s*"(.*?)",\s*answer:\s*"(.*?)"\s*\}'
    return re.findall(pattern, text, re.DOTALL)

def tdk_exists(word):
    try:
        r = requests.get(f"https://sozluk.gov.tr/gts?ara={word}", timeout=5)
        data = r.json()
        return isinstance(data, list) and len(data) > 0
    except:
        return None

BASE_DIR = Path(__file__).parent
FILES = {
    p.name: int(re.search(r'words(\d+)\.ts', p.name).group(1))
    for p in sorted(BASE_DIR.glob("words*.ts"))
}

issues = []

for filename, expected_len in FILES.items():
    path = BASE_DIR / filename
    entries = parse_ts(path)
    print(f"\n{filename}: {len(entries)} giriş işleniyor...")

    for i, (clue, answer) in enumerate(entries):
        row_issues = []

        # Uzunluk kontrolü
        if len(answer) != expected_len:
            row_issues.append(f"wrong_length({len(answer)})")

        # Boşluk/slash kontrolü
        if " " in answer or "/" in answer:
            row_issues.append("space_or_slash")

        # Harf dışı karakter
        if re.search(r'[^a-zA-ZğüşıöçĞÜŞİÖÇ]', answer):
            row_issues.append("non_letter")

        # TDK kontrolü (sadece uzunluk doğruysa sorgulamaya değer)
        if not row_issues:
            exists = tdk_exists(answer)
            if exists is False:
                row_issues.append("not_in_tdk")
            time.sleep(0.15)  # rate limit

        if row_issues:
            issues.append({
                "file": filename,
                "row": i + 1,
                "answer": answer,
                "issues": ", ".join(row_issues),
                "clue": clue[:80],
            })

        if (i + 1) % 500 == 0:
            print(f"  {i + 1}/{len(entries)} tamamlandı, {len(issues)} sorun bulundu")

out_path = BASE_DIR / "validation_report.csv"
with open(out_path, "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.DictWriter(f, fieldnames=["file", "row", "answer", "issues", "clue"])
    writer.writeheader()
    writer.writerows(issues)

print(f"\nBitti. Toplam sorun: {len(issues)}")
print(f"Rapor: {out_path}")