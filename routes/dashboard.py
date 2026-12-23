from flask import Blueprint, jsonify, session
from models import Product
from routes import login_required
from services import compute_dashboard_stats

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.get("/stats")
@login_required
def get_stats():
    products = Product.query.filter_by(user_id=session["user_id"]).all()
    stats = compute_dashboard_stats(products)
    return jsonify(stats), 200
