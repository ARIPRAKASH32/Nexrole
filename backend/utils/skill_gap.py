def compute_skill_gap(user_skills: set[str], required_skills: set[str]) -> list[str]:
    return sorted(required_skills - user_skills)
