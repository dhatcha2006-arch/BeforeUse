import secrets
from flask import Flask, jsonify, request, session
from .extensions import db
from config import Config


def create_app(config_class=Config):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    db.init_app(app)

    # Ensure CSRF token exists in session
    @app.before_request
    def ensure_csrf_token():
        if "csrf_token" not in session:
            session["csrf_token"] = secrets.token_urlsafe(32)

        # Enforce CSRF on state-changing requests when authenticated via session
        if (
            not app.config.get("TESTING", False)
            and request.method in ("POST", "PUT", "PATCH", "DELETE")
            and "user_id" in session
            and request.path not in ("/api/auth/login", "/api/auth/register")
        ):
            token = request.headers.get("X-CSRF-Token")
            if not token or not secrets.compare_digest(token, session.get("csrf_token", "")):
                return jsonify({"error": "Invalid or missing CSRF token"}), 403

    # Register blueprints
    from routes.auth import auth_bp
    from routes.products import products_bp
    from routes.dashboard import dashboard_bp
    from routes.alerts import alerts_bp
    from routes.shopping import shopping_bp
    from routes.profile import profile_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(alerts_bp)
    app.register_blueprint(shopping_bp)
    app.register_blueprint(profile_bp)

    # Consistent JSON error handlers
    @app.errorhandler(400)
    def bad_request(err):
        return jsonify({"error": "Bad request", "message": str(err)}), 400

    @app.errorhandler(404)
    def not_found(err):
        return jsonify({"error": "Resource not found"}), 404

    @app.errorhandler(405)
    def method_not_allowed(err):
        return jsonify({"error": "Method not allowed"}), 405

    @app.errorhandler(500)
    def internal_error(err):
        return jsonify({"error": "Internal server error"}), 500

    with app.app_context():
        db.create_all()

    return app
