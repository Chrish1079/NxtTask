from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Note, Task
import re

bp = Blueprint("notes", __name__)


def _current_user_notes():
    uid = get_jwt_identity()
    # JWT identity is a string, convert to int for database query
    return Note.query.filter_by(user_id=int(uid))


def _simple_summary(text, max_sentences=3):
    """Extractive summary: first N sentences. Fallback when no AI key."""
    if not (text and text.strip()):
        return ""
    sentences = re.split(r"[.!?]+", text.strip())
    sentences = [s.strip() for s in sentences if s.strip()]
    return ". ".join(sentences[:max_sentences]) + ("." if sentences else "")


@bp.route("", methods=["GET"])
@jwt_required()
def list_notes():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    per_page = min(max(per_page, 1), 100)  # Clamp between 1 and 100
    page = max(page, 1)  # Ensure page >= 1

    query = _current_user_notes().order_by(Note.updated_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        "items": [n.to_dict() for n in pagination.items],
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
def create_note():
    uid = int(get_jwt_identity())
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    title = (data.get("title") or "").strip() or "Untitled"
    task_id = data.get("task_id")
    if task_id is not None and task_id != "":
        try:
            task_id = int(task_id)
            task = Task.query.filter_by(id=task_id, user_id=int(uid)).first()
            if not task:
                return jsonify({"error": "task not found"}), 404
        except (ValueError, TypeError):
            task_id = None
    else:
        task_id = None

    try:
        note = Note(
            user_id=uid,
            task_id=task_id,
            title=title,
            content=(data.get("content") or "").strip(),
        )
        db.session.add(note)
        db.session.commit()
        return jsonify(note.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to create note: {str(e)}"}), 500


@bp.route("/<int:note_id>", methods=["GET"])
@jwt_required()
def get_note(note_id):
    n = _current_user_notes().filter_by(id=note_id).first()
    if not n:
        return jsonify({"error": "note not found"}), 404
    return jsonify(n.to_dict())


@bp.route("/<int:note_id>", methods=["PATCH", "PUT"])
@jwt_required()
def update_note(note_id):
    n = _current_user_notes().filter_by(id=note_id).first()
    if not n:
        return jsonify({"error": "note not found"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400

    if "title" in data:
        n.title = (str(data["title"]) or "Untitled").strip()
    if "content" in data:
        n.content = (data["content"] or "").strip()
    if "task_id" in data:
        tid = data["task_id"]
        if tid is None:
            n.task_id = None
        else:
            t = Task.query.filter_by(id=tid, user_id=n.user_id).first()
            if not t:
                return jsonify({"error": "task not found"}), 404
            n.task_id = tid

    db.session.commit()
    return jsonify(n.to_dict())


@bp.route("/<int:note_id>", methods=["DELETE"])
@jwt_required()
def delete_note(note_id):
    n = _current_user_notes().filter_by(id=note_id).first()
    if not n:
        return jsonify({"error": "note not found"}), 404
    db.session.delete(n)
    db.session.commit()
    return "", 204


@bp.route("/<int:note_id>/summarize", methods=["POST"])
@jwt_required()
def summarize_note(note_id):
    """Optional AI summarization. Uses Hugging Face if API key set, else extractive fallback."""
    n = _current_user_notes().filter_by(id=note_id).first()
    if not n:
        return jsonify({"error": "note not found"}), 404
    text = (n.content or "").strip()
    if not text:
        return jsonify({"summary": "", "source": "none"})

    hf_key = (current_app.config.get("HUGGINGFACE_API_KEY") or "").strip()
    if hf_key and len(text) > 100:
        try:
            import urllib.request
            import json as _json
            req = urllib.request.Request(
                "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
                data=_json.dumps({"inputs": text[:1024]}).encode(),
                headers={
                    "Authorization": f"Bearer {hf_key}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                out = _json.loads(resp.read().decode())
            if isinstance(out, list) and len(out) > 0 and "summary_text" in out[0]:
                return jsonify({"summary": out[0]["summary_text"], "source": "huggingface"})
        except Exception:
            pass

    summary = _simple_summary(text)
    return jsonify({"summary": summary, "source": "extractive"})

