# Admin controls

The main page displays admin controls without a sign-in prompt. The guest route
(`?add`) hides those controls. This is only a page-level distinction: Firebase
Realtime Database does not know which URL a visitor opened, and anyone can
remove `?add` or call the database directly.

The current database rules still require an authenticated admin for queue
changes and score resets. Therefore, showing the controls on the main page does
not grant those database permissions; skip and reset actions can be rejected
until the Firebase project owner configures an authorization method. Making the
database accept unauthenticated admin actions would also let guest users perform
them, so it cannot safely enforce "main link only."
