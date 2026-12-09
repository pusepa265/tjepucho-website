import os
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)


@app.route("/")
def home():
    initiatives = [
        {
            "title": "Health & Hospital Support",
            "summary": "Supporting clinics, hospital outreach, and vulnerable patients in Jenda and surrounding communities.",
            "image": "images/hospital-outreach.PNG",
        },
        {
            "title": "Sanitation & Hygiene",
            "summary": "Promoting cleaner surroundings, safer waste handling, and improved community hygiene.",
            "image": "images/sanitation poor.jpeg",
        },
        {
            "title": "Environmental Restoration",
            "summary": "Rehabilitating degraded land, planting trees/bamboo, and encouraging eco-friendly practices.",
            "image": "images/committee-posing.PNG",
        },
    ]
    return render_template("index.html", initiatives=initiatives)


@app.route("/api/donate", methods=["POST"])
def create_donation():
    data = request.get_json(silent=True) or {}
    donor_name = (data.get("donor_name") or "Anonymous Supporter").strip()
    method = (data.get("method") or "").strip()
    amount = data.get("amount")

    try:
        amount_val = float(amount)
    except (TypeError, ValueError):
        return jsonify({"ok": False, "error": "Please enter a valid donation amount."}), 400

    if amount_val <= 0:
        return jsonify({"ok": False, "error": "Donation amount must be greater than zero."}), 400

    if not method:
        return jsonify({"ok": False, "error": "Please select a payment method."}), 400

    return jsonify({
        "ok": True,
        "message": f"Donation request logged for {donor_name} ({amount_val:.2f} via {method}).",
        "reference": f"TJP-{method.upper().replace(' ', '')[:6]}-{int(amount_val * 100)}",
    }), 201


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
