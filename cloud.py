"""Server-only Supabase connections for Little Link."""
import os

import boto3
import psycopg
from botocore.config import Config
from psycopg.rows import dict_row

BUCKET = "little-link"
required = ("DATABASE_URL", "S3_ENDPOINT", "S3_REGION", "S3_ACCESS_KEY_ID",
            "S3_SECRET_ACCESS_KEY", "SECRET_KEY")
missing = [key for key in required if not os.getenv(key)]
if missing:
    raise RuntimeError("Missing deployment settings: " + ", ".join(missing))
if not os.environ["S3_ENDPOINT"].startswith("https://"):
    raise RuntimeError("Use the Supabase HTTPS S3 endpoint")

storage = boto3.client(
    "s3", endpoint_url=os.environ["S3_ENDPOINT"], region_name=os.environ["S3_REGION"],
    aws_access_key_id=os.environ["S3_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["S3_SECRET_ACCESS_KEY"],
    config=Config(signature_version="s3v4", s3={"addressing_style": "path"},
                  request_checksum_calculation="when_required",
                  response_checksum_validation="when_required",
                  connect_timeout=5, retries={"max_attempts": 2}),
)


class Database(psycopg.Connection):
    def execute(self, query, params=None, **kwargs):
        # Shared SQL uses SQLite parameter markers, never literal question marks.
        return super().execute(query.replace("?", "%s"), params, **kwargs)


def connect(initialize=False):
    db = Database.connect(os.environ["DATABASE_URL"], row_factory=dict_row,
                          sslmode="require", connect_timeout=10, prepare_threshold=None)
    if initialize:
        db.execute("CREATE SCHEMA IF NOT EXISTS little_link")
        db.execute("REVOKE ALL ON SCHEMA little_link FROM PUBLIC, anon, authenticated")
    db.execute("SET search_path TO little_link")
    return db


def check_bucket(db):
    row = db.execute("SELECT public FROM storage.buckets WHERE id = ?", (BUCKET,)).fetchone()
    if not row or row["public"]:
        raise RuntimeError("Create a private Supabase Storage bucket named little-link")
    storage.head_bucket(Bucket=BUCKET)


def put(name, path):
    with open(path, "rb") as stream:
        storage.put_object(Bucket=BUCKET, Key=name, Body=stream,
                           ContentType="application/octet-stream")


def remove(name):
    storage.delete_object(Bucket=BUCKET, Key=name)


def download(name):
    return storage.get_object(Bucket=BUCKET, Key=name)["Body"]
