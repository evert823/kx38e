import getpass
import hashlib
import requests

base_url = "https://vps1.mcs2web.com"

username = input("Username or email: ")
password_hash = hashlib.sha256(
    getpass.getpass("Password: ").encode("utf-8")
).hexdigest()

with requests.Session() as session:
    login = session.post(
        f"{base_url}/kx38e/auth/login",
        json={
            "username_or_email": username,
            "password": password_hash,
        },
        timeout=10,
    )
    login.raise_for_status()

    notes = session.post(
        f"{base_url}/kx38e_notes/api/fetchexistingnotes",
        timeout=10,
    )
    notes.raise_for_status()
    print(notes.json())
