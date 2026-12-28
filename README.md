# kx38e

## What this does
kx38e is basically a cross-device clipboardmanager: type on your laptop and copy on your mobile.
It allows you to manage text notes on a webpage.
It could eliminate dependency on web.whatsapp, desktop whatsapp, desktop Signal.
- FastAPI and sqlite backend
- Javascript, html, css
- authentication based on email, username, password
- Tested with python 3.12 and 3.14
- For self-hosting

## Other features
- Show my ip and other details as they appear to apache

## BUGS
- #FIXED When 2 apps with this auth code run on one VPS and subdomain then cookies and registration links get mixed up

## setup
see setup_kx38e.md

## Account login password security
The user management flow is well-tested - password is hashed client-side and encrypted server-side

## Note content security WARNING
There is a client-side encryption feature for the notes, but it's not well integrated with the note management flow.
When relying on this feature, the user should be aware that:
- Notes are stored as plaintext, unless explicitly encrypted AND explicitly saved after encrypting
- The user must remember the encryption pass key per note
- A page refresh re-orders the notes with last-updated on top

## Terms of use
GNU General Public License version 3
