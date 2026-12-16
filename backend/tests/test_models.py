from app.models import Base


def test_achievements_table_matches_the_plan():
    table = Base.metadata.tables["achievements"]

    assert set(table.columns.keys()) == {
        "id",
        "owner_id",
        "title",
        "description",
        "ordered",
        "deadline",
        "created_at",
    }
    assert table.columns["deadline"].nullable
    assert not table.columns["title"].nullable


def primary_key_of(table_name):
    return [column.name for column in Base.metadata.tables[table_name].primary_key]


def test_composite_keys_prevent_duplicates():
    assert primary_key_of("participants") == ["achievement_id", "user_id"]
    assert primary_key_of("goal_completions") == ["goal_id", "user_id"]
