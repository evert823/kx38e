# Steps to self-host kx38e

# PREREQUISITES
- domain name             | in this repo mcs2web.com
- subdomain               | in this repo vps1
- choose html folder name | in this repo webnotes
- choose portnumber       | in this repo 8517
  (in 8000–9999 or 10000–19999 range)
- your internet-facing Ubuntu server (VPS)
- DNS A-record pointing to IP-address of the VPS
- Apache redirect vps1.mcs2web.com --> /var/www/dev/mysite

1.
Create folder /var/www/dev/mysite/webnotes/
This is for html, css, js

2.
Create folder /home/administrator/kx38e/
This is for python - clone the GitHub project
python3 -m venv venv

3.
note that baseurl in main.py is kx38e_notes/api:
from app.api import router as api_router
...
app.include_router(api_router, prefix="/kx38e_notes/api")

4.
For uvicorn, pick a unique portnumber per app - as example here we say 8517
So that kx38e is started with:
uvicorn main:app --host 127.0.0.1 --port 8517

5.
/etc/apache2/sites-available/mysite.conf
inside <VirtualHost>, added lines:
    ProxyPass "/kx38e_notes/api/" "http://127.0.0.1:8517/kx38e_notes/api/"
    ProxyPassReverse "/kx38e_notes/api/" "http://127.0.0.1:8517/kx38e_notes/api/"

    ProxyPass "/kx38e/auth" "http://127.0.0.1:8517/kx38e/auth"
    ProxyPassReverse "/kx38e/auth" "http://127.0.0.1:8517/kx38e/auth"

sudo systemctl reload apache2

5a.
/etc/apache2/sites-available/mysite-le-ssl.conf
inside <VirtualHost *:443>, added lines:
    ProxyPass "/kx38e_notes/api/" "http://127.0.0.1:8517/kx38e_notes/api/"
    ProxyPassReverse "/kx38e_notes/api/" "http://127.0.0.1:8517/kx38e_notes/api/"

    ProxyPass "/kx38e/auth" "http://127.0.0.1:8517/kx38e/auth"
    ProxyPassReverse "/kx38e/auth" "http://127.0.0.1:8517/kx38e/auth"

Do the same under <VirtualHost *:80>

sudo systemctl reload apache2

7.
Steps to (re-)start the process:
ps -ef | grep uvicorn
write the PID e.g. 12345
kill 12345
cd /home/administrator/kx38e/
source venv/bin/activate
pip install -r requirements.txt
nohup uvicorn main:app --host 127.0.0.1 --port 8517 &
disown

8.
Bring it under systemd services
To describe how to do that is not in scope of this repo

