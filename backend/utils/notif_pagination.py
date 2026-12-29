def paginate_slice(total: int, page: int = 1, per_page: int = 15) -> dict:
    p = max(1, int(page))
    pp = min(50, max(1, int(per_page)))
    return {'page': p, 'per_page': pp, 'total': total, 'pages': max(1, (total + pp - 1) // pp)}
