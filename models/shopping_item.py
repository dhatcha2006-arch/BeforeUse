from datetime import datetime, timezone
from app.extensions import db


class ShoppingItem(db.Model):
    __tablename__ = "shopping_items"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    item_name = db.Column(db.String(150), nullable=False)
    quantity = db.Column(db.String(60), nullable=False, default="1")
    is_purchased = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "user_id": self.user_id,
            "item_name": self.item_name,
            "quantity": self.quantity,
            "is_purchased": self.is_purchased,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
