# Admin controls

The main page asks for a simple password before showing admin controls. The
page code contains only a salted PBKDF2 hash, not the password itself. This is a
client-side convenience lock to prevent accidental taps, not real access
control: the hash and page logic are public and can be bypassed. The guest route
(`?add`) hides admin controls.

The current database rules still require an authenticated admin for queue
changes and score resets. Therefore, showing the controls on the main page does
not grant those database permissions; skip and reset actions can be rejected
until the Firebase project owner configures an authorization method. Making the
database accept unauthenticated admin actions would also let guest users perform
them, so it cannot safely enforce "main link only."

## Shared cat scores

The page saves a tap locally so it survives reopening the same browser. Local
scores cannot appear on another device. Each new click sends exactly one
Firebase increment; old local-only scores are not bulk-uploaded. For the live
shared leaderboard, the Firebase project owner must publish this repository's
`database.rules.json` in Realtime Database > Rules. Those rules allow public
score reads and individual score increments. If Firebase rejects a tap, the
page reports that it is only saved on the current device.
