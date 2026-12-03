from flask import jsonify


def ok(data=None, message=None, status=200):
    return jsonify({"success": True, "data": data, "message": message}), status


def fail(message, status=400, errors=None):
    body = {"success": False, "message": message}
    if errors:
        body["errors"] = errors
    return jsonify(body), status
