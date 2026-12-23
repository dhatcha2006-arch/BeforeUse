from datetime import date
from flask import Blueprint, jsonify, request, session
from app.extensions import db
from models import Product
from routes import login_required

products_bp = Blueprint("products", __name__, url_prefix="/api/products")


def _parse_product_payload(data: dict, partial: bool = False):
    errors = []
    parsed = {}

    if not partial or "product_name" in data:
        name = (data.get("product_name") or "").strip()
        if not name:
            errors.append("product_name is required")
        else:
            parsed["product_name"] = name

    if not partial or "category" in data:
        cat = (data.get("category") or "").strip()
        if not cat:
            errors.append("category is required")
        else:
            parsed["category"] = cat

    if not partial or "purchase_date" in data:
        try:
            parsed["purchase_date"] = date.fromisoformat(str(data.get("purchase_date")))
        except (TypeError, ValueError):
            errors.append("purchase_date must be YYYY-MM-DD")

    if not partial or "expiry_date" in data:
        try:
            parsed["expiry_date"] = date.fromisoformat(str(data.get("expiry_date")))
        except (TypeError, ValueError):
            errors.append("expiry_date must be YYYY-MM-DD")

    if not partial or "quantity" in data:
        try:
            qty = float(data.get("quantity"))
            if qty < 0:
                errors.append("quantity cannot be negative")
            else:
                parsed["quantity"] = qty
        except (TypeError, ValueError):
            errors.append("quantity must be a number")

    if not partial or "unit" in data:
        unit = (data.get("unit") or "").strip()
        if not unit:
            errors.append("unit is required")
        else:
            parsed["unit"] = unit

    if not partial or "minimum_stock" in data:
        try:
            ms = float(data.get("minimum_stock"))
            if ms < 0:
                errors.append("minimum_stock cannot be negative")
            else:
                parsed["minimum_stock"] = ms
        except (TypeError, ValueError):
            errors.append("minimum_stock must be a number")

    if "notes" in data:
        parsed["notes"] = (data.get("notes") or "").strip()

    return parsed, errors


@products_bp.get("")
@login_required
def list_products():
    user_id = session["user_id"]
    query = Product.query.filter_by(user_id=user_id)

    category = (request.args.get("category") or "").strip()
    search = (request.args.get("search") or "").strip().lower()

    if category:
        query = query.filter_by(category=category)

    items = query.order_by(Product.expiry_date.asc()).all()
    if search:
        items = [p for p in items if search in p.product_name.lower() or search in (p.notes or "").lower()]

    return jsonify({"products": [p.to_dict() for p in items]}), 200


@products_bp.post("")
@login_required
def create_product():
    data = request.get_json(silent=True) or {}
    parsed, errors = _parse_product_payload(data, partial=False)
    if errors:
        return jsonify({"error": "Validation failed", "details": errors}), 400

    product = Product(user_id=session["user_id"], **parsed)
    db.session.add(product)
    db.session.commit()
    return jsonify({"product": product.to_dict()}), 201


@products_bp.get("/<int:product_id>")
@login_required
def get_product(product_id: int):
    product = Product.query.filter_by(id=product_id, user_id=session["user_id"]).first()
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"product": product.to_dict()}), 200


@products_bp.put("/<int:product_id>")
@login_required
def update_product(product_id: int):
    product = Product.query.filter_by(id=product_id, user_id=session["user_id"]).first()
    if not product:
        return jsonify({"error": "Product not found"}), 404

    data = request.get_json(silent=True) or {}
    parsed, errors = _parse_product_payload(data, partial=True)
    if errors:
        return jsonify({"error": "Validation failed", "details": errors}), 400

    for k, v in parsed.items():
        setattr(product, k, v)
    db.session.commit()
    return jsonify({"product": product.to_dict()}), 200


@products_bp.delete("/<int:product_id>")
@login_required
def delete_product(product_id: int):
    product = Product.query.filter_by(id=product_id, user_id=session["user_id"]).first()
    if not product:
        return jsonify({"error": "Product not found"}), 404

    db.session.delete(product)
    db.session.commit()
    return jsonify({"deleted": True}), 200
