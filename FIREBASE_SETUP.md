# Firebase admin setup

The public site uses Firebase Authentication custom tokens for admin sign-in.
The shared password is stored as a Firebase Functions secret and is never
included in the website source. Database rules remain the enforcement boundary:
everyone can submit songs and increment tap scores, while only the admin UID can
manage the queue or reset scores.

## One-time setup

1. Make sure Firebase CLI is logged in and project `index-a9742` is selected.
   Cloud Functions deployment requires the project to use the Blaze billing
   plan.
2. In Firebase Console, add `aumzizi000-design.github.io` under
   Authentication > Settings > Authorized domains. Google Sign-In is no longer
   used; the function issues custom Firebase Auth tokens after checking the
   password.
3. Set a strong shared password of at least 24 characters. Store it as a
   Firebase Functions secret; do not put it in this repository or send it in
   chat:

   ```sh
   firebase functions:secrets:set ADMIN_PASSWORD --project index-a9742
   ```

4. In Realtime Database > Data, create `/admins/shared-password-admin` with the
   boolean value `true`. Admin permissions are restricted to this UID, so
   previously authorized Google UIDs do not retain access under the new rules.
5. Install the function dependencies and deploy the function and rules:

   ```sh
   npm --prefix functions install
   firebase deploy --only functions:loginAdmin,database --project index-a9742
   ```

The login endpoint allows requests only from the hosted site, limits each IP to
five failed attempts per 15-minute window, and checks the password in the
function before issuing a Firebase custom token. Both admin devices use the
same password. Signing out on one device does not sign out the other.

To change the password later, run the secret command again and redeploy:

```sh
firebase functions:secrets:set ADMIN_PASSWORD --project index-a9742
firebase deploy --only functions:loginAdmin --project index-a9742
```

The database rules are in `database.rules.json`. Public tap IDs are client
generated and can be spoofed, so the ranking is a casual game leaderboard, not
an identity-verified score.
