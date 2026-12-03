"""Creates backend/.env for you (random SECRET_KEY + your MySQL password)."""
import getpass, os, secrets

if os.path.exists(".env"):
    print(".env already exists - delete it first if you want to recreate it.")
else:
    user = input("MySQL user [root]: ").strip() or "root"
    pwd = getpass.getpass("MySQL password (typing is hidden): ")
    text = open(".env.example", encoding="utf-8").read()
    text = text.replace("change-me-to-a-long-random-string", secrets.token_hex(32))
    text = text.replace("DB_USER=root", f"DB_USER={user}")
    text = text.replace("your_mysql_password", pwd)
    open(".env", "w", encoding="utf-8").write(text)
    print("Created .env")
