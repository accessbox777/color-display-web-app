# Color Display Web App

This is a standalone iPad web app version of the color display tool.

## What it does

- Fills the screen with red, green, and blue in sequence.
- Uses a user-selected interval in seconds.
- Hides the control bar until the screen is touched.
- Works offline after the first successful load through its service worker cache.

## Local preview on the Mac

From this folder, run:

```bash
python3 -m http.server 8123
```

Then open [http://localhost:8123](http://localhost:8123).

## Use on the iPad

1. Host this folder on a simple static site.
2. Open the site in Safari on the iPad.
3. Tap `Share`.
4. Tap `Add to Home Screen`.
5. Launch it from the Home Screen for standalone full-screen mode.

## Notes

- This avoids the 7-day Personal Team app expiration because it is not a native signed app.
- It does not depend on the App Store or Apple provisioning profiles.
- Offline storage can still be cleared by iPadOS if the user clears Safari data or the system reclaims website storage.
