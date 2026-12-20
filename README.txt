UPDATE: Fixed split-screen toolbar layout, reserved save-status space, and reduced redundant save and preview updates while editing. Existing data format and GitHub settings unchanged.

STAMP BOOK — DEVICE SYNCHRONIZATION AND STORAGE MANAGER

GET STARTED
Extract the ZIP. Open index.html in Chrome, Edge, or another modern browser.
Keep the HTML, CSS and JS files together. For your phone, update the Stamp Book
website on GitHub Pages using the contents of this folder. Before replacing an
existing website, download a backup of the old book. Use the same website address
to retain browser data; browser storage is tied to the origin and sometimes the file path.

PRIVATE DATA REPOSITORY (GitHub)
1. Go to https://github.com/new
2. Choose your personal account. Name: stamp-book-data
3. Visibility: Private. Turn on Add README. Create repository.
4. Do NOT turn on GitHub Pages for this private repository.
   It is for data only. Keep your public Stamp Book website repository separate.
   Never upload a private backup/token to the public website.

FINE-GRAINED TOKEN
1. Open https://github.com/settings/personal-access-tokens/new
2. Name: Stamp Book Sync. Choose an expiration and your personal account.
3. Repository access: Only select repositories. Select stamp-book-data.
4. Repository permissions: Contents -> Read and write.
   Metadata read-only is automatically granted. No other permissions needed.
5. Generate token; copy it somewhere secure (e.g. a password manager).
   Never put the token into the website files, public repository, or backup.
   It begins with github_pat_. The site retains it in memory for this session only.
   Re-enter after reloading; use the same token on both devices if desired.
   Revoke the token in GitHub if it is exposed.

LAPTOP FIRST
- Open your updated Stamp Book website (use the HTTPS GitHub Pages URL).
- Click Device Sync. Enter username/stamp-book-data (not a URL).
- Paste the token, Connect, and wait for the status.
- Backup your local book before replacing any shared copy. Select Upload This Device
  if the laptop is your correct version and you wish to replace GitHub's version.

PHONE SECOND
- Open the same updated HTTPS website in Safari or Chrome.
- Click Device Sync. Enter the same private repository and token.
- Connect. A new blank book automatically receives the shared data.
- If both have different versions, choose Download GitHub Copy only after
  backing up the phone. That action replaces the whole phone collection.
- Enable Automatic sync (15 seconds) or tap Sync Now. Keep the site open and
  connected; sync checks again on focus/visibility and after internet returns.
  If you edit both devices offline, the app asks which version to keep; it
  does not merge simultaneous edits. Back up both versions first.
  Page title, background, image and crop/resize positions are synced.
  Current page selection is kept separately on each device.

STORAGE MANAGER
- Shows local collection size, page count, filled stamps, estimated browser quota,
  persistence status, and a button to retry saving.
- Download Local Backup: JSON with all pages and images. Restore Backup accepts
  this format and the original Stamp Book JSON. Never publicly share backups.
- Restore pauses automatic sync. If you want to make restored data the shared
  version, click Upload This Device and download it on the other device.
- Request persistent storage: the browser can decline. Regular backups are important.
- Offline editing works in the locally opened app; GitHub sync requires internet.
- Chunked image storage reuses unchanged stamps and compresses new stamp data.
  Very large books can still take time to sync. A single encoded stamp may not
  exceed 64 MiB. Old GitHub commits/chunks may retain previous images; deleting
  a stamp in the app does not completely erase its history in the data repo.
- One open editing tab per device is recommended. A private repository is
  access-controlled, not end-to-end encrypted. GitHub and browser quotas apply.
- PNG downloads are still images; GIFs can display in stamps but export as stills.

TROUBLESHOOTING
401: Token expired or invalid. Check token and reconnect.
403: Check Contents read/write, repository access, rate limits or branch protections.
404: Check exact owner/repository, private visibility and token repository access.
If GitHub Pages is enabled on the data repository, disable it.
If the data repository is empty, initialize it by creating a README.
If the website is not updated, refresh both devices; check all 6 web files were uploaded.
No account credentials or working token are included in this ZIP.
