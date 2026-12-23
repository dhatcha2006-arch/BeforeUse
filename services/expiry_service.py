from datetime import date


def classify_expiry(expiry_date: date, today: date | None = None) -> tuple[str, int]:
    """Return (status, days_remaining) for a product's expiry date."""
    ref = today or date.today()
    days_left = (expiry_date - ref).days
    if days_left < 0:
        return "expired", days_left
    if days_left <= 7:
        return "expiring_7_days", days_left
    if days_left <= 30:
        return "expiring_30_days", days_left
    return "fresh", days_left


def compute_dashboard_stats(products: list, today: date | None = None) -> dict:
    """Compute dashboard statistics without conflating expired and expiring items."""
    ref = today or date.today()
    expired = 0
    expiring_7 = 0
    expiring_30 = 0
    low_stock = 0

    for p in products:
        status, _ = classify_expiry(p.expiry_date, ref)
        if status == "expired":
            expired += 1
        elif status == "expiring_7_days":
            expiring_7 += 1
        elif status == "expiring_30_days":
            expiring_30 += 1

        if p.quantity <= p.minimum_stock:
            low_stock += 1

    return {
        "total_products": len(products),
        "expired_products": expired,
        "expiring_within_7_days": expiring_7,
        "expiring_within_30_days": expiring_30,
        "low_stock_products": low_stock,
    }


def compute_alerts(products: list, today: date | None = None) -> dict:
    """Group products into distinct expired, expiring_soon, and low_stock lists."""
    ref = today or date.today()
    expired = []
    expiring_soon = []
    low_stock = []

    for p in products:
        status, days_left = classify_expiry(p.expiry_date, ref)
        item = {**p.to_dict(), "days_remaining": days_left, "expiry_status": status}

        if status == "expired":
            expired.append(item)
        elif status in ("expiring_7_days", "expiring_30_days"):
            expiring_soon.append(item)

        if p.quantity <= p.minimum_stock:
            low_stock.append(item)

    return {
        "expired": expired,
        "expiring_soon": expiring_soon,
        "low_stock": low_stock,
    }
