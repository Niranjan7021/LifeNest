"""
End-to-end API test. Needs MySQL running with schema.sql loaded and backend/.env set.
Run from the backend folder:   python tests/smoke_test.py
Creates two throw-away users and deletes them at the end.
"""
import os, sys, uuid
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app import app
from database import execute

passed = failed = 0


def check(name, cond, extra=""):
    global passed, failed
    if cond:
        passed += 1
        print(f"  PASS  {name}")
    else:
        failed += 1
        print(f"  FAIL  {name} {extra}")


def new_client(tag):
    c = app.test_client()
    email = f"test_{tag.lower()}_{uuid.uuid4().hex[:6]}@example.com"
    r = c.post("/api/auth/register", json={"full_name": f"Tester {tag}", "email": email,
                                           "password": "Passw0rd!", "confirm_password": "Passw0rd!"})
    assert r.status_code == 201, r.get_json()
    return c, email, r.get_json()["data"]["id"]


a, email_a, uid_a = new_client("A")
b, email_b, uid_b = new_client("B")
try:
    print("Authentication")
    anon = app.test_client()
    check("protected route blocks anonymous users (401)", anon.get("/api/tasks").status_code == 401)
    check("duplicate email rejected (409)", anon.post("/api/auth/register", json={
        "full_name": "Dup", "email": email_a, "password": "Passw0rd!", "confirm_password": "Passw0rd!"}).status_code == 409)
    check("weak password rejected", anon.post("/api/auth/register", json={
        "full_name": "Weak", "email": "w@example.com", "password": "abc", "confirm_password": "abc"}).status_code == 400)
    check("wrong password rejected (401)", anon.post("/api/auth/login", json={"email": email_a, "password": "nope"}).status_code == 401)
    check("login works", anon.post("/api/auth/login", json={"email": email_a, "password": "Passw0rd!"}).status_code == 200)
    check("/me returns the user", anon.get("/api/auth/me").get_json()["data"]["email"] == email_a)
    anon.post("/api/auth/logout")
    check("logout clears session", anon.get("/api/auth/me").status_code == 401)

    print("Tasks / notes / reminders")
    r = a.post("/api/tasks", json={"title": "Pay bill", "priority": "High", "due_date": "2030-01-05"})
    tid = r.get_json()["data"]["id"]
    check("create task (201)", r.status_code == 201)
    check("task needs a title", a.post("/api/tasks", json={"title": " "}).status_code == 400)
    check("bad priority rejected", a.post("/api/tasks", json={"title": "x", "priority": "Huge"}).status_code == 400)
    check("update task", a.put(f"/api/tasks/{tid}", json={"title": "Pay bills"}).get_json()["data"]["title"] == "Pay bills")
    check("complete task", a.put(f"/api/tasks/{tid}", json={"is_completed": True}).get_json()["data"]["is_completed"] == 1)
    nid = a.post("/api/notes", json={"title": "N", "content": "hello"}).get_json()["data"]["id"]
    check("create + list note", any(n["id"] == nid for n in a.get("/api/notes").get_json()["data"]))
    rid = a.post("/api/reminders", json={"title": "R", "remind_at": "2030-01-01T09:30"}).get_json()["data"]["id"]
    check("create reminder with datetime", rid > 0)

    print("Inventory / shopping")
    pid = a.post("/api/inventory", json={"name": "Milk", "quantity": 1, "unit": "litre", "min_stock": 2, "expiry_date": "2020-01-01"}).get_json()["data"]["id"]
    check("negative quantity rejected", a.post("/api/inventory", json={"name": "x", "quantity": -3}).status_code == 400)
    check("update stock quantity", float(a.put(f"/api/inventory/{pid}", json={"quantity": 5}).get_json()["data"]["quantity"]) == 5)
    sid = a.post("/api/shopping", json={"item_name": "Eggs", "quantity": 12}).get_json()["data"]["id"]
    check("mark shopping item purchased", a.put(f"/api/shopping/{sid}", json={"is_purchased": True}).get_json()["data"]["is_purchased"] == 1)

    print("Appliances / maintenance")
    apid = a.post("/api/appliances", json={"name": "AC", "purchase_date": "2024-01-01", "warranty_expiry": "2030-01-01"}).get_json()["data"]["id"]
    check("warranty before purchase rejected", a.post("/api/appliances", json={"name": "Bad", "purchase_date": "2024-01-01", "warranty_expiry": "2023-01-01"}).status_code == 400)
    mr = a.post("/api/maintenance", json={"appliance_id": apid, "service_date": "2024-06-01", "next_service_date": "2024-12-01", "cost": 500})
    mid = mr.get_json()["data"]["id"]
    check("create maintenance record", mr.status_code == 201 and mr.get_json()["data"]["appliance_name"] == "AC")
    check("next service before service rejected", a.post("/api/maintenance", json={"appliance_id": apid, "service_date": "2024-06-01", "next_service_date": "2024-01-01"}).status_code == 400)
    check("maintenance alerts show overdue", len(a.get("/api/maintenance/alerts").get_json()["data"]["overdue"]) == 1)

    print("Dashboard (real MySQL numbers)")
    s = a.get("/api/dashboard").get_json()["data"]["stats"]
    check("dashboard counts match", s["total_tasks"] == 1 and s["completed_tasks"] == 1 and s["inventory_items"] == 1
          and s["appliances"] == 1 and s["expired_items"] == 1 and s["overdue_maintenance"] == 1, str(s))

    print("User isolation")
    check("B sees none of A's tasks", b.get("/api/tasks").get_json()["data"] == [])
    check("B cannot update A's task (404)", b.put(f"/api/tasks/{tid}", json={"title": "hack"}).status_code == 404)
    check("B cannot delete A's note (404)", b.delete(f"/api/notes/{nid}").status_code == 404)
    check("B cannot attach record to A's appliance", b.post("/api/maintenance", json={"appliance_id": apid, "service_date": "2024-01-01"}).status_code == 400)
    check("B dashboard is empty", b.get("/api/dashboard").get_json()["data"]["stats"]["total_tasks"] == 0)
    check("SQL injection text is stored safely", a.post("/api/notes", json={"title": "'; DROP TABLE users;--", "content": "x"}).status_code == 201)
    check("users table still exists", app.test_client().post("/api/auth/login", json={"email": email_a, "password": "Passw0rd!"}).status_code == 200)

    print("Delete + cascade")
    check("delete task", a.delete(f"/api/tasks/{tid}").status_code == 200)
    check("deleting appliance cascades to maintenance", a.delete(f"/api/appliances/{apid}").status_code == 200 and a.get("/api/maintenance").get_json()["data"] == [])
    check("activity log recorded", len(a.get("/api/dashboard").get_json()["data"]["recent"]) > 0)
finally:
    for uid in (uid_a, uid_b):
        execute("DELETE FROM users WHERE id=%s", (uid,))

print(f"\n{passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
