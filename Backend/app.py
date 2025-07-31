import logging
import os
import requests
from flask import Flask, request, jsonify
from config  import configure_cors
from logging.handlers import RotatingFileHandler
from werkzeug.exceptions import HTTPException

app = Flask(__name__)

# Initialize CORS
configure_cors(app)

LOG_FILE_PATH = os.getenv("LOG_FILE_PATH", "logs/app.log")
os.makedirs(os.path.dirname(LOG_FILE_PATH), exist_ok=True)
handler = RotatingFileHandler(LOG_FILE_PATH, maxBytes=1_000_000, backupCount=3)
handler.setFormatter(logging.Formatter('[%(asctime)s] %(levelname)s: %(message)s'))
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
logger.addHandler(handler)

AUTH_API_URL = "http://posapi.iconnectgroup.com/Api/GetAuthToken"
LOGIN_API_URL = "http://posapi.iconnectgroup.com/Api/Wms/UserLogin"

AUTH_CODE_MAP = {
    "tnr": "turNER",
    "act": "AshleYcT",
    "act1": "Ashleyct1"
}

@app.route('/api/token', methods=['GET'])
def get_login_token():
    code = request.args.get("Code").strip().lower()
    logger.info(f"Received code: {code}")

    auth_code = AUTH_CODE_MAP.get(code)
    if not auth_code:
        return jsonify({"error": "Missing 'AuthCode' parameter"}), 400

    payload = {
        "grant_type": "password",
        "AuthCode": auth_code
    }

    try:
        logger.info("Calling GetAuthToken API...")
        response = requests.post(AUTH_API_URL, data=payload)
        response.raise_for_status()
        data = response.json()
        return jsonify({
            "access_token": data.get("access_token"),
            "token_type": data.get("token_type", "Bearer"),
            "expires": data.get(".expires")
        }), 200
    except requests.exceptions.RequestException as e:
        logger.error("Token API Error: %s", str(e))
        return jsonify({"error": "Failed to get token"}), 502

@app.route('/api/login', methods=['POST'])
def login_proxy():
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return jsonify({"error": "Authorization token required"}), 401

    token = auth_header.split(" ")[1]
    data = request.get_json()
    encrypted_cred = data.get("EncryptedCred")

    if not encrypted_cred:
        return jsonify({"error": "EncryptedCred is required"}), 400

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }

    try:
        logger.info("Calling UserLogin API...")
        response = requests.post(LOGIN_API_URL, headers=headers, json={"EncryptedCred": encrypted_cred})
        response.raise_for_status()
        return jsonify(response.json()), 200
    except requests.exceptions.RequestException as e:
        logger.error("Login API Error: %s", str(e))
        if e.response is not None:
            logger.error("Login API Response: %s", e.response.text)
        return jsonify({"error": e.response.text}), 502

@app.errorhandler(Exception)
def handle_exception(e):
    code = 500
    if isinstance(e, HTTPException):
        code = e.code
    logger.error("Unhandled Exception: %s", str(e))
    return jsonify({"error": "An internal server error occurred."}), code

if __name__ == '__main__':
    app.run(debug=True, use_reloader=False, port=5000)
