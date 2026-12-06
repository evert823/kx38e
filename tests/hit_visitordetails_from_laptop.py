import requests

response = requests.get(
    "https://vps1.mcs2web.com/kx38e_notes/api/visitordetails",
    timeout=10,
)
response.raise_for_status()
print(response.json())
