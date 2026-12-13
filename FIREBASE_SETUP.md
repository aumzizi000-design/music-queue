# Firebase admin setup

The app's admin controls rely on Firebase Authentication and Realtime Database
rules. A Google sign-in by itself does not grant admin access.

1. In Firebase Console for project `index-a9742`, enable **Google** under
   Authentication > Sign-in method. Regular users do not sign in. Add
   `aumzizi000-design.github.io` under Authentication > Settings > Authorized
   domains.
2. Publish the rules from `database.rules.json` in Realtime Database >
   Rules. Anyone can add a new queue item and increment a tap score. Only
   registered admin UIDs can skip/remove queue items or reset all scores.
3. Open the main site on each admin device and choose **เข้าสู่ระบบ Google**.
   Sign in with each intended Google account. Before it is authorized, the page
   displays that account's Firebase UID.
4. In Realtime Database > Data, create `admins` if needed. Add a child for each
   UID shown in step 3 and set its value to boolean `true` (not the text `"true"`).
   Refresh the main site or choose **ตรวจสอบสิทธิ์**. The account should then
   show as an admin.

Do not grant admin rights based only on a name or a browser-local setting. The
database rules are the enforcement boundary; the page only controls which
buttons are shown. Public tap IDs are client-generated and can be spoofed, so
the ranking is a casual game leaderboard, not an identity-verified score.

To publish rules with the Firebase CLI instead of the console, run:

```sh
firebase deploy --only database --project index-a9742
```
