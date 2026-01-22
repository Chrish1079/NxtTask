from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import Task

bp = Blueprint("tasks", __name__)


def _current_user_tasks():
    uid = get_jwt_identity()
    # JWT identity is a string, convert to int for database query
    return Task.query.filter_by(user_id=int(uid))


@bp.route("", methods=["GET"])
@jwt_required()
def list_tasks():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    per_page = min(max(per_page, 1), 100)  # Clamp between 1 and 100
    page = max(page, 1)  # Ensure page >= 1

    query = _current_user_tasks().order_by(Task.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        "items": [t.to_dict() for t in pagination.items],
        "pagination": {
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total": pagination.total,
            "pages": pagination.pages,
            "has_next": pagination.has_next,
            "has_prev": pagination.has_prev,
        }
    })


@bp.route("", methods=["POST"])
@jwt_required()
def create_task():
    uid = int(get_jwt_identity())
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "title required"}), 400

    due = None
    if data.get("due_date"):
        try:
            due = datetime.fromisoformat(data["due_date"].replace("Z", "+00:00")).date()
        except (ValueError, TypeError):
            pass
    priority = (data.get("priority") or "medium").lower()
    if priority not in ("low", "medium", "high"):
        priority = "medium"

    try:
        task = Task(
            user_id=uid,
            title=title,
            description=(data.get("description") or "").strip(),
            due_date=due,
            priority=priority,
        )
        db.session.add(task)
        db.session.commit()
        return jsonify(task.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to create task: {str(e)}"}), 500


@bp.route("/<int:task_id>", methods=["GET"])
@jwt_required()
def get_task(task_id):
    t = _current_user_tasks().filter_by(id=task_id).first()
    if not t:
        return jsonify({"error": "task not found"}), 404
    return jsonify(t.to_dict())


@bp.route("/<int:task_id>", methods=["PATCH", "PUT"])
@jwt_required()
def update_task(task_id):
    t = _current_user_tasks().filter_by(id=task_id).first()
    if not t:
        return jsonify({"error": "task not found"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400

    if "title" in data and data["title"] is not None:
        title = str(data["title"]).strip()
        if title:
            t.title = title
    if "description" in data:
        t.description = (data["description"] or "").strip()
    if "due_date" in data:
        if data["due_date"] is None:
            t.due_date = None
        else:
            try:
                t.due_date = datetime.fromisoformat(
                    str(data["due_date"]).replace("Z", "+00:00")
                ).date()
            except (ValueError, TypeError):
                pass
    if "completed" in data:
        t.completed = bool(data["completed"])
    if "priority" in data:
        p = str(data["priority"]).lower()
        if p in ("low", "medium", "high"):
            t.priority = p

    db.session.commit()
    return jsonify(t.to_dict())


@bp.route("/<int:task_id>", methods=["DELETE"])
@jwt_required()
def delete_task(task_id):
    t = _current_user_tasks().filter_by(id=task_id).first()
    if not t:
        return jsonify({"error": "task not found"}), 404
    db.session.delete(t)
    db.session.commit()
    return "", 204

