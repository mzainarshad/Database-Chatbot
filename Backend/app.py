import logging
import os
import traceback
import pyodbc
import pandas as pd
import json
import re
from decimal import Decimal
from flask import Flask, request, jsonify, send_from_directory, url_for
from config import configure_cors
from logging.handlers import RotatingFileHandler
from werkzeug.exceptions import HTTPException
from db import run_sql_query
from prompt_helper import get_sql_and_text_response
from chart_generator import generate_chart
from flask import send_from_directory, make_response

# ------------------- Custom JSON Encoder -------------------
class CustomJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super(CustomJSONEncoder, self).default(obj)


# ------------------- Flask App Setup -------------------
app = Flask(__name__, static_url_path='', static_folder='static')
app.json_provider_class.JSONEncoder = CustomJSONEncoder
configure_cors(app)

# ------------------- Logging Setup -------------------
LOG_FILE_PATH = os.getenv("LOG_FILE_PATH", "logs/app.log")
os.makedirs(os.path.dirname(LOG_FILE_PATH), exist_ok=True)
handler = RotatingFileHandler(LOG_FILE_PATH, maxBytes=1_000_000, backupCount=3)
handler.setFormatter(logging.Formatter('[%(asctime)s] %(levelname)s: %(message)s'))
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
logger.addHandler(handler)


# ------------------- Core API: Query -------------------
# ------------------- Core API: Query -------------------
@app.route('/api/query', methods=['POST'])
def query():
    SQL_COL_Generated = ""

    data = request.json
    if not data or "question" not in data:
        return jsonify({"error": "Question is required."}), 400
    
    question = data["question"].strip()
    if not question:
        return jsonify({"error": "Question is required."}), 400

    sql = ""
    try:
        sql, explanation, chart_title = get_sql_and_text_response(question)

        if sql == "SENSITIVE_QUERY_ERROR":
            return jsonify({"error": explanation}), 403

        if sql == "SQL_PARSE_ERROR":
            return jsonify({"error": "The AI response was not in the correct format."}), 500

        # Only allow SELECT statements
        if not sql.lower().strip().startswith("select"):
            return jsonify({
                "text": explanation,
                "table": [],
                "columns": [],
                "chart_url": None,
                "chart_title": None
            })

        # ------------------- Fix AI SQL Issues -------------------
        # Remove any invalid AND in ORDER BY
        order_by_match = re.search(r'(ORDER\s+BY\s+.+)', sql, re.IGNORECASE)
        if order_by_match:
            order_by_clause = order_by_match.group(1)
            # Remove any AND inside ORDER BY
            fixed_order_by = re.split(r'\bAND\b', order_by_clause, flags=re.IGNORECASE)[0].strip()
            sql = sql[:order_by_match.start()] + fixed_order_by
            if fixed_order_by != order_by_clause:
                logger.warning(f"Fixed invalid ORDER BY clause in AI-generated SQL:\nOriginal: {order_by_clause}\nFixed: {fixed_order_by}")

        print(f"\nExecuting SQL Query:\n---\n{sql}\n---\n")

        try:
            columnName = extract_base_columns(sql)
            SQL_COL_Generated = ", ".join(columnName)
        except Exception as e:
            logger.warning(f"Column extraction failed for SQL: {sql} | Error: {str(e)}")
            SQL_COL_Generated = ""

        # Run SQL and fetch data
        df = run_sql_query(sql)
        if df.empty:
            return jsonify({"error": "No record found"}), 404

        # Generate chart if applicable
        chart_url = None
        chart_filename = generate_chart(df, title=chart_title)
        if chart_filename:
            chart_url = url_for('serve_chart', filename=chart_filename, _external=True)
            print(f"Generated Chart URL: {chart_url}")

        table_data = json.loads(df.to_json(orient="records", date_format="iso"))

        return jsonify({
            "sql": sql,
            "table": table_data,
            "columns": list(df.columns),
            "chart_url": chart_url,
            "text": explanation,
            "chart_title": chart_title,
            "sql_query_columns": SQL_COL_Generated
        })

    except pyodbc.Error as db_error:
        error_message = str(db_error)
        logger.error(f"Database error for SQL: {sql} | Error: {error_message}")

        if "Invalid column name" in error_message or "Invalid object name" in error_message:
            return jsonify({"error": "I couldn't find the data you asked for. Please try rephrasing your question."}), 400
        else:
            return jsonify({"error": "An error occurred while querying the database."}), 500

    except Exception as e:
        error_traceback = traceback.format_exc()
        logger.error(f"A critical error occurred in /api/query:\n{error_traceback}")
        return jsonify({"error": f"An internal server error occurred: {str(e)}"}), 500


# ------------------- Chart Serving -------------------
@app.route("/static/charts/<path:filename>")
def serve_chart(filename):
    response = make_response(send_from_directory("static/charts", filename))
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS"
    return response


# ------------------- Helper Function -------------------
def extract_base_columns(sql_query):
    """Extract all non-keyword, non-alias column names from a SQL query."""
    all_bracketed = re.findall(r'\[([^\]]+)\]', sql_query, re.IGNORECASE)
    sql_keywords = {'SELECT', 'FROM', 'WHERE', 'TOP', 'ORDER BY', 'GROUP BY', 
                    'HAVING', 'JOIN', 'ON', 'AS', 'END', 'CASE', 'WHEN', 
                    'THEN', 'ELSE', 'ISNULL', 'LTRIM', 'RTRIM', 'OFFSET', 
                    'ROWS', 'FETCH', 'NEXT', 'ONLY', 'DESC', 'ASC'}
    table_names = set(re.findall(r'(?:FROM|JOIN)\s+\[([^\]]+)\]', sql_query, re.IGNORECASE))
    aliases = set(re.findall(r'AS\s+\[([^\]]+)\]', sql_query, re.IGNORECASE))
    base_columns = [
        col for col in set(all_bracketed) 
        if (col.upper() not in sql_keywords and col not in table_names and col not in aliases)
    ]
    return base_columns


# ------------------- Global Error Handler -------------------
@app.errorhandler(Exception)
def handle_exception(e):
    code = 500
    if isinstance(e, HTTPException): 
        code = e.code
    logger.error(f"Unhandled Exception: {traceback.format_exc()}")
    return jsonify({"error": "An internal server error occurred"}), code


# ------------------- Run App -------------------
if __name__ == '__main__':
    app.run(debug=True, use_reloader=False)
