from flask import Flask, render_template, request, jsonify
from markupsafe import escape

app = Flask(__name__, static_folder="static", template_folder="templates")

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/calc", methods=["POST"])
def calc():
    data = request.get_json(force=True, silent=True) or {}
    expr = str(data.get("expr", "")).strip()

    if expr == "":
        return jsonify({"result": None, "error": "Empty expression"}), 400

    # whitelist characters (digits, operators, parentheses, decimal, spaces, e/E for exponents)
    allowed = set("0123456789+-*/().%eE ")
    for ch in expr:
        if ch not in allowed:
            return jsonify({"result": None, "error": "Unsupported character detected"}), 400

    try:
        # safe-ish eval: no builtins, no globals
        result = eval(expr, {"__builtins__": None}, {})
    except ZeroDivisionError:
        return jsonify({"result": None, "error": "Division by zero"}), 400
    except Exception as e:
        return jsonify({"result": None, "error": f"Invalid expression: {escape(str(e))}"}), 400

    return jsonify({"result": result, "error": None})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
