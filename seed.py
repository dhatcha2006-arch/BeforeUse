from datetime import date, timedelta
from app import create_app
from app.extensions import db
from models import User, Product, ShoppingItem


def seed():
    app = create_app()
    with app.app_context():
        db.create_all()

        if User.query.filter_by(email="karthik.s@gmail.com").first():
            print("Database already seeded.")
            return

        user = User(name="Karthik Subramanian", email="karthik.s@gmail.com")
        user.set_password("password123")
        db.session.add(user)
        db.session.flush()

        today = date.today()
        products = [
            Product(
                user_id=user.id,
                product_name="Organic Whole Milk",
                category="Dairy & Eggs",
                purchase_date=today - timedelta(days=5),
                expiry_date=today + timedelta(days=2),
                quantity=1,
                unit="Litre",
                minimum_stock=2,
                notes="Middle fridge shelf",
            ),
            Product(
                user_id=user.id,
                product_name="Greek Yogurt",
                category="Dairy & Eggs",
                purchase_date=today - timedelta(days=10),
                expiry_date=today - timedelta(days=1),
                quantity=1,
                unit="Tub",
                minimum_stock=1,
                notes="Check before using",
            ),
            Product(
                user_id=user.id,
                product_name="Basmati Rice",
                category="Pantry & Dry Goods",
                purchase_date=today - timedelta(days=30),
                expiry_date=today + timedelta(days=180),
                quantity=3,
                unit="kg",
                minimum_stock=1,
                notes="Airtight container",
            ),
            Product(
                user_id=user.id,
                product_name="Canned Chickpeas",
                category="Pantry & Dry Goods",
                purchase_date=today - timedelta(days=20),
                expiry_date=today + timedelta(days=20),
                quantity=4,
                unit="Cans",
                minimum_stock=2,
                notes="",
            ),
        ]
        db.session.add_all(products)

        shopping = [
            ShoppingItem(user_id=user.id, item_name="Organic Whole Milk", quantity="2 Litres", is_purchased=False),
            ShoppingItem(user_id=user.id, item_name="Dishwashing Liquid", quantity="1 Bottle", is_purchased=False),
            ShoppingItem(user_id=user.id, item_name="Olive Oil", quantity="1 Litre", is_purchased=True),
        ]
        db.session.add_all(shopping)
        db.session.commit()
        print("Seeded sample user, products, and shopping items.")


if __name__ == "__main__":
    seed()
