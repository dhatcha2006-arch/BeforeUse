from flask import Blueprint, jsonify, request, session
from app.extensions import db
from models import ShoppingItem
from routes import login_required

shopping_bp = Blueprint("shopping", __name__, url_prefix="/api/shopping-list")


@shopping_bp.get("")
@login_required
def list_items():
    items = (
        ShoppingItem.query.filter_by(user_id=session["user_id"])
        .order_by(ShoppingItem.is_purchased.asc(), ShoppingItem.created_at.desc())
        .all()
    )
    return jsonify({"items": [i.to_dict() for i in items]}), 200


@shopping_bp.post("")
@login_required
def add_item():
    data = request.get_json(silent=True) or {}
    item_name = (data.get("item_name") or "").strip()
    quantity = str(data.get("quantity") or "1").strip()

    if not item_name:
        return jsonify({"error": "item_name is required"}), 400

    item = ShoppingItem(user_id=session["user_id"], item_name=item_name, quantity=quantity)
    db.session.add(item)
    db.session.commit()
    return jsonify({"item": item.to_dict()}), 201


@shopping_bp.put("/<int:item_id>")
@login_required
def update_item(item_id: int):
    item = ShoppingItem.query.filter_by(id=item_id, user_id=session["user_id"]).first()
    if not item:
        return jsonify({"error": "Shopping item not found"}), 404

    data = request.get_json(silent=True) or {}
    if "item_name" in data:
        name = (data.get("item_name") or "").strip()
        if not name:
            return jsonify({"error": "item_name cannot be empty"}), 400
        item.item_name = name
    if "quantity" in data:
        item.quantity = str(data.get("quantity") or "1").strip()
    if "is_purchased" in data:
        item.is_purchased = bool(data.get("is_purchased"))

    db.session.commit()
    return jsonify({"item": item.to_dict()}), 200


@shopping_bp.delete("/<int:item_id>")
@login_required
def delete_item(item_id: int):
    item = ShoppingItem.query.filter_by(id=item_id, user_id=session["user_id"]).first()
    if not item:
        return jsonify({"error": "Shopping item not found"}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({"deleted": True}), 200
