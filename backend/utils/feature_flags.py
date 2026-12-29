FLAGS = {'enable_recommendations': True, 'enable_portfolio_preview': True}

def is_enabled(flag: str) -> bool:
    return bool(FLAGS.get(flag, False))
