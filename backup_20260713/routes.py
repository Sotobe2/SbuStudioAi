from flask import Blueprint
from flask import request
from flask import jsonify

from projectgenerator import ProjectGenerator

api = Blueprint("api", __name__, url_prefix="/api")

generator = ProjectGenerator()


@api.route("/generate", methods=["POST"])
def generate():

    data = request.get_json()

    prompt = data.get("prompt", "")

    result = generator.generate_project(prompt)

    return jsonify(result)


@api.route("/edit", methods=["POST"])
def edit_project():

    data = request.get_json()

    project_name = data.get("project_name", "")
    prompt = data.get("prompt", "")

    result = generator.edit_project(
        project_name,
        prompt
    )

    return jsonify(result)