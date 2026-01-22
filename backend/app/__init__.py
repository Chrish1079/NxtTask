from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS

from config import Config

db = SQLAlchemy()
jwt = JWTManager()


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, origins=["http://localhost:5173"], supports_credentials=True)
    db.init_app(app)
    jwt.init_app(app)

    # JWT error handlers
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Token has expired"}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        import logging
        logging.error(f"Invalid token error: {str(error)}")
        return jsonify({"error": f"Invalid token: {str(error)}"}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({"error": "Authorization token is missing"}), 401

    from app.routes import auth, tasks, notes
    app.register_blueprint(auth.bp, url_prefix="/api/auth")
    app.register_blueprint(tasks.bp, url_prefix="/api/tasks")
    app.register_blueprint(notes.bp, url_prefix="/api/notes")

    with app.app_context():
        db.create_all()

    return app

