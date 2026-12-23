from datetime import date, timedelta


def register_and_login(client, email="test@example.com"):
    res = client.post(
        "/api/auth/register",
        json={"name": "Test User", "email": email, "password": "password123"},
    )
    assert res.status_code == 201
    return res.get_json()


def test_auth_flow(client):
    register_and_login(client)
    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.get_json()["user"]["email"] == "test@example.com"

    out = client.post("/api/auth/logout")
    assert out.status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_product_crud_and_isolation(client):
    register_and_login(client, "user1@example.com")
    today = date.today()
    res = client.post(
        "/api/products",
        json={
            "product_name": "Milk",
            "category": "Dairy & Eggs",
            "purchase_date": today.isoformat(),
            "expiry_date": (today + timedelta(days=3)).isoformat(),
            "quantity": 1,
            "unit": "Litre",
            "minimum_stock": 2,
        },
    )
    assert res.status_code == 201
    prod_id = res.get_json()["product"]["id"]

    # Negative quantity rejected
    bad = client.post(
        "/api/products",
        json={
            "product_name": "Eggs",
            "category": "Dairy & Eggs",
            "purchase_date": today.isoformat(),
            "expiry_date": today.isoformat(),
            "quantity": -1,
            "unit": "pcs",
            "minimum_stock": 1,
        },
    )
    assert bad.status_code == 400

    # Dashboard & alerts
    stats = client.get("/api/dashboard/stats").get_json()
    assert stats["total_products"] == 1
    assert stats["expiring_within_7_days"] == 1
    assert stats["low_stock_products"] == 1

    alerts = client.get("/api/alerts").get_json()
    assert len(alerts["expiring_soon"]) == 1
    assert len(alerts["expired"]) == 0
    assert len(alerts["low_stock"]) == 1

    # Update & delete
    upd = client.put(f"/api/products/{prod_id}", json={"quantity": 3})
    assert upd.status_code == 200
    assert upd.get_json()["product"]["quantity"] == 3

    # Second user cannot access first user's product
    client.post("/api/auth/logout")
    register_and_login(client, "user2@example.com")
    assert client.get(f"/api/products/{prod_id}").status_code == 404


def test_shopping_list_and_profile(client):
    register_and_login(client)
    add = client.post("/api/shopping-list", json={"item_name": "Rice", "quantity": "2 kg"})
    assert add.status_code == 201
    item_id = add.get_json()["item"]["id"]

    tog = client.put(f"/api/shopping-list/{item_id}", json={"is_purchased": True})
    assert tog.status_code == 200
    assert tog.get_json()["item"]["is_purchased"] is True

    prof = client.put("/api/profile", json={"name": "Updated Name"})
    assert prof.status_code == 200
    assert prof.get_json()["profile"]["name"] == "Updated Name"
