import sqlite3

def backup_sqlite(src_path: str, dst_path: str) -> None:
    with sqlite3.connect(src_path) as src, sqlite3.connect(dst_path) as dst:
        src.backup(dst)
