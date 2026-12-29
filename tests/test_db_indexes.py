from sqlalchemy import inspect

from backend.extensions import db


def test_created_at_and_user_id_indexes_exist(app):
    with app.app_context():
        inspector = inspect(db.engine)
        for table_name, table in db.metadata.tables.items():
            indexes = inspector.get_indexes(table_name)
            indexed_cols = {col for idx in indexes for col in idx["column_names"]}
            if "created_at" in table.columns:
                assert "created_at" in indexed_cols, f"Missing created_at index on {table_name}"
            if "user_id" in table.columns and not table.columns["user_id"].unique:
                assert "user_id" in indexed_cols, f"Missing user_id index on {table_name}"
            if "public_slug" in table.columns:
                assert "public_slug" in indexed_cols, f"Missing public_slug index on {table_name}"
