from flask import Blueprint, jsonify, session
from models import Product
from routes import login_required
from services import compute_alerts

alerts_bp = Blueprint("alerts", __name__, url_prefix="/api/alerts")


@alerts_bp.get("")
@login_required
def get_alerts():
    products = Product.query.filter_by(user_id=session["user_id"]).order_by(Product.expiry_date.asc()).all()
    return jsonify(compute_alerts(products)), 200
