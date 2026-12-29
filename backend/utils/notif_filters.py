ALLOWED_READ_FILTERS = {'all', 'unread', 'read'}

def normalize_read_filter(val: str) -> str:
    v = (val or 'all').lower()
    return v if v in ALLOWED_READ_FILTERS else 'all'
