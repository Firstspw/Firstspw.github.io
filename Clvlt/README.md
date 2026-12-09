# CloudVault TH setup

The app stores file bytes in Firebase Storage and searchable item metadata in
Cloud Firestore. A signed-in account is required to upload and manage items.
Public files are readable by anyone; private files are readable only by the
owning account. Without Firebase configuration, the app uses this browser's
local storage and does not sync to other devices.

## Firebase setup

1. Create a Firebase project and register a Web app.
2. Enable **Email/Password** sign-in in Firebase Authentication. Anonymous
   sign-in is not required; public items are browsable without an account.
3. Create a Firestore database and a Cloud Storage bucket.
4. Copy the Web app's public Firebase configuration into `firebase-config.js`.
   Firebase web configuration is not a secret; access control is enforced by
   the rules files.
5. Deploy `firestore.rules` and `storage.rules` from this directory:

   ```sh
   firebase deploy --only firestore:rules,storage
   ```

6. Replace the example origin in `storage-cors.json` with the exact HTTPS
   origin hosting this app, then apply that CORS policy to the Firebase Storage
   bucket. The app downloads through the Firebase SDK so Firebase Storage
   rules, rather than public download-token URLs, enforce private-file access.
   For example: `gcloud storage buckets update gs://YOUR-BUCKET --cors-file=storage-cors.json`.

Before deploying the new rules, remove legacy `ownerPin` fields from existing
public Firestore records (or delete those records). Firestore reads return every
field in a document, so old public PIN values should not be left in readable
documents. Legacy private records created under anonymous device IDs are not
migrated to account ownership; create new uploads after signing in.
