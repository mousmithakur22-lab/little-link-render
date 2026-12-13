# Little Link

Share files or a folder as a ZIP with an expiring download link and QR code. The whole multipart request must be under 50 MB. Choose 1 hour, 6 hours, 24 hours, 3 days or 7 days. Anyone with the link can download until expiry. The app checks expiry on access and removes up to ten expired objects per relevant request. The upload history keeps expired entries.

## Deploy on Render Free

1. Create a dedicated **Free** Supabase project. Save its database password securely. In Storage create a **private** bucket named **little-link**. Allow ZIP and binary uploads and set the file limit to 50 MB. Keep the bucket private.
2. In Supabase, open **Connect** and copy the **Session pooler** PostgreSQL URI (port 5432). Replace the password placeholder with your URL-encoded database password. Use the project database owner for this setup. The app creates its own private little_link schema and tables at startup.
3. In Storage settings, enable the S3 protocol and generate server-side S3 access keys. Copy the S3 endpoint including /storage/v1/s3 and the region exactly as displayed. These credentials have broad access. Never put them in Git, browser code or chat.
4. Push the source to a GitHub repository with render.yaml at its root. Exclude .venv, instance, .env, credentials and local data. On Render choose **New > Blueprint**, connect the repository and confirm **Free** with no disk. Fill the prompted environment variables.

| Render variable | Value |
| --- | --- |
| DATABASE_URL | Session pooler URI from step 2 |
| S3_ENDPOINT | HTTPS S3 endpoint from step 3 |
| S3_REGION | Supabase storage region |
| S3_ACCESS_KEY_ID | Generated S3 access key ID |
| S3_SECRET_ACCESS_KEY | Matching S3 secret |

Render generates SECRET_KEY. Keep it stable across deploys. The app refuses to start on Render if credentials are missing or the bucket is missing or public. Local accounts and uploads are not migrated automatically.

5. After deployment check /health and the homepage. Register a test user, upload a small file and a folder, then download in a private window. Restart the service and verify the same links, QR images and account history still work.

Free services have usage quotas and may sleep or pause. Monitor Supabase storage and egress, especially since guests can upload files. Do not enable paid upgrades if you need to stay within free allowances.

## Email verification and recovery

On Render Free, set RESEND_API_KEY and SMTP_FROM in the service environment to use Resend over HTTPS. Use a sender authorized for your recipients. Public delivery may require your own verified domain. Without a mail provider, login and file sharing work but verification and password reset emails cannot be delivered. Links expire after 30 minutes.

## Local development

With the cloud variables unset, run the following from the project root using Python 3.13.

    python -m pip install -r requirements.txt
    python main.py

Open http://127.0.0.1:5000. SQLite and uploads stay in instance/ unless LITTLE_LINK_DATA_DIR is set. QR images are generated on demand. The camera scanner needs localhost or HTTPS. For local SMTP use SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD and SMTP_FROM.

## References

- https://render.com/docs/free
- https://supabase.com/docs/guides/database/connecting-to-postgres
- https://supabase.com/docs/guides/storage/s3/authentication
- https://supabase.com/docs/guides/storage/uploads/file-limits
