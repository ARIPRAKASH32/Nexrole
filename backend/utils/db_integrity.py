import sqlite3

def check_integrity(db_path: str) -> bool:
    with sqlite3.connect(db_path) as conn:
        res = conn.execute('PRAGMA integrity_check;').fetchone()
        return res is not None and res[0] == 'ok'
