from app.config import Settings


def test_allowed_origins_accepts_comma_separated_values():
    settings = Settings(_env_file=None, cors_origins="http://localhost:5173, http://127.0.0.1:5173")

    assert settings.allowed_origins == ["http://localhost:5173", "http://127.0.0.1:5173"]


def test_allowed_origins_accepts_json_array():
    settings = Settings(_env_file=None, cors_origins='["http://localhost:5173"]')

    assert settings.allowed_origins == ["http://localhost:5173"]
