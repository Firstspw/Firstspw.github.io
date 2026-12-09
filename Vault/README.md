# CloudVault TH setup

The app stores link metadata in Cloud Firestore. In the current Spark-compatible
mode, file bytes are saved in this browser's local storage (up to 750 KB per
file) and do not sync to other devices. Cloud Storage file uploads require the
Blaze plan. An email account is required for cloud-synced Firestore links.
Without Firebase configuration, all items remain local to this browser.

## Firebase setup

1. Create a Firebase project and register a Web app.
2. Enable **Email/Password** sign-in in Firebase Authentication. Anonymous
   sign-in is not required; public items are browsable without an account.
3. Create a Firestore database. To upload files, enable Cloud Storage and
   create its default bucket. Firebase currently requires the **Blaze**
   (pay-as-you-go) plan for Cloud Storage; usage may incur charges beyond any
   applicable no-cost quota. Firestore-only link records do not require Storage.
   The current app keeps `USE_LOCAL_FILES_WITH_FIREBASE` enabled in `index.html`;
   set it to `false` only after enabling Blaze and configuring the Storage bucket
   and rules to upload file bytes to Firebase.
4. Copy the Web app's public Firebase configuration into `firebase-config.js`.
   Firebase web configuration is not a secret; access control is enforced by
   the rules files.
5. Deploy `firestore.rules`. Deploy `storage.rules` only after a Cloud Storage
   bucket is enabled and configured:

   ```sh
   firebase deploy --only firestore:rules
   firebase deploy --only storage
   ```

6. Replace the example origin in `storage-cors.json` with the HTTPS origin
   hosting this app (scheme and hostname only; do not include a path or trailing
   slash), then apply that CORS policy to the Firebase Storage bucket. The
   policy allows the Firebase SDK's upload methods and browser preflight
   requests, as well as downloads through the SDK. Firebase Storage rules,
   rather than public download-token URLs, enforce private-file access. For
   example: `gcloud storage buckets update gs://YOUR-BUCKET --cors-file=storage-cors.json`.

Before deploying the new rules, remove legacy `ownerPin` fields from existing
public Firestore records (or delete those records). Firestore reads return every
field in a document, so old public PIN values should not be left in readable
documents. Legacy private records created under anonymous device IDs are not
migrated to account ownership; create new uploads after signing in.

## Admin access

Admin access is a Firebase Authentication custom claim, not a shared password.
The app and Firestore/Storage rules require the signed-in user's `admin` claim
to be exactly `true` before allowing management of other accounts' Cloud
records. The claim must only be assigned from a trusted environment using the
Firebase Admin SDK; never put Admin SDK credentials or claim-setting code in
this browser app.

For example, run this in a trusted Node.js environment that has
`firebase-admin` installed and Application Default Credentials configured:

```js
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

initializeApp({ credential: applicationDefault() });
const auth = getAuth();
const user = await auth.getUserByEmail('admin@example.com');
await auth.setCustomUserClaims(user.uid, {
  ...(user.customClaims || {}),
  admin: true
});
```

Deploy the updated rules, then sign out and back in with that email account.
The Admin view manages Cloud Firestore records and Cloud Storage objects (when
Storage is enabled). Files saved in browser local storage remain limited to
that device and cannot be managed remotely.
