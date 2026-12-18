import re

input_file = "qa-pamapps.sql"
output_file = "qa-pamapps-pg.sql"

with open(input_file, "r", encoding="utf-8", errors="replace") as f:
    sql = f.read()

# 1. Hapus komentar khas MySQL /*!40101 ... */ dan SET SQL_MODE / START TRANSACTION / COMMIT
sql = re.sub(r"/\*!.*?\*/;", "", sql, flags=re.DOTALL)
sql = re.sub(r"^SET\s+.*?;", "", sql, flags=re.MULTILINE)
sql = re.sub(r"^START TRANSACTION;", "", sql, flags=re.MULTILINE)
sql = re.sub(r"^COMMIT;", "", sql, flags=re.MULTILINE)

# 2. Ubah backtick ` menjadi tanda kutip ganda "
sql = sql.replace("`", '"')

# 3. Ubah tipe data khas MySQL ke PostgreSQL
sql = re.sub(r"\bint\(\d+\)", "INTEGER", sql, flags=re.IGNORECASE)
sql = re.sub(r"\btinyint\(\d+\)", "SMALLINT", sql, flags=re.IGNORECASE)
sql = re.sub(r"\bbigint\(\d+\)", "BIGINT", sql, flags=re.IGNORECASE)
sql = re.sub(r"\blongtext\b", "TEXT", sql, flags=re.IGNORECASE)
sql = re.sub(r"\bmediumtext\b", "TEXT", sql, flags=re.IGNORECASE)
sql = re.sub(r"\bdatetime\b", "TIMESTAMP", sql, flags=re.IGNORECASE)
sql = re.sub(r"\bdouble\b", "DOUBLE PRECISION", sql, flags=re.IGNORECASE)

# 4. Hapus atribut akhir CREATE TABLE khas MySQL (ENGINE=InnoDB, DEFAULT CHARSET, dll.)
sql = re.sub(r"\)\s*ENGINE=.*?;", ");", sql, flags=re.DOTALL | re.IGNORECASE)

# 5. Hapus blok ALTER TABLE ... MODIFY ... AUTO_INCREMENT khas phpMyAdmin
sql = re.sub(
    r"ALTER TABLE\s+\"[^\"]+\"\s+MODIFY\s+.*?;",
    "",
    sql,
    flags=re.DOTALL | re.IGNORECASE,
)

# 6. Ubah ADD PRIMARY KEY / ADD KEY khas phpMyAdmin jika perlu
sql = re.sub(
    r"ALTER TABLE\s+(\"[^\"]+\")\s+ADD KEY\s+\"([^\"]+)\"\s*\(([^)]+)\);",
    r'CREATE INDEX "\2" ON \1 (\3);',
    sql,
    flags=re.IGNORECASE,
)

# 7. Rapikan escape string \' menjadi '' (standar SQL PostgreSQL)
sql = sql.replace("\\'", "''")
sql = sql.replace('\\"', '"')

with open(output_file, "w", encoding="utf-8") as f:
    f.write(sql)

print("Selesai! File hasil konversi tersimpan di:", output_file)