import joblib
import numpy as np
import pandas as pd
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.cluster import KMeans, DBSCAN
import traceback

# --- Application Setup ---
app = Flask(__name__)
CORS(app)

# Configure structured logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# --- Configuration Management ---
# Centralize configuration for models and features for easier maintenance.
config = {
    'models': {
        'logistic': 'best_logistic_regression_model.pkl',
        'dbscan': 'hdbscan_model.pkl',
        'kmeans': 'kmeans_model.pkl'
    },
    'features': [
        'Days for shipping (real)', 'Days for shipment (scheduled)',
        'Shipping Mode', 'Order City', 'Order State', 'Order Country',
        'Market', 'Order Item Quantity', 'Product Category Id',
        'Department Name', 'delay_days'
    ]
}

# --- Load Models ---
# Load all models at startup and store them in a dictionary.
models = {}
try:
    for model_name, model_path in config['models'].items():
        models[model_name] = joblib.load(model_path)
    logging.info("All models loaded successfully.")
except FileNotFoundError as e:
    logging.error(f"Fatal Error: Model file not found at '{e.filename}'. Application cannot start.")
    exit()
except Exception as e:
    logging.error(f"An unexpected error occurred while loading models: {e}")
    exit()

# --- Helper Functions ---
def _extract_features(data):
    """Extracts and orders features from the input JSON data into a DataFrame."""
    try:
        df = pd.DataFrame([data])
        return df[config['features']]
    except KeyError as e:
        raise KeyError(f"Missing feature in input data: {e}")

def _preprocess_features(df):
    """Preprocesses features using the logistic regression model's preprocessor."""
    preprocessor = models['logistic'].named_steps['preprocessor']
    return preprocessor.transform(df)

def _create_response(data, status_code=200):
    """Creates a JSON response with a given status code."""
    return jsonify(data), status_code

# --- API Endpoint ---
@app.route('/predict', methods=['POST'])
def predict():
    """Handles prediction requests for different models."""
    try:
        data = request.get_json()
        if not data:
            return _create_response({'error': 'No input data provided.'}, 400)

        model_type = data.get('model')
        features = data.get('features')

        if not model_type or not features:
            return _create_response({'error': 'Missing "model" or "features" in request.'}, 400)

        if model_type not in models:
            logging.warning(f"Invalid model type requested: {model_type}")
            return _create_response({'error': f"Model type '{model_type}' is not valid."}, 400)

        features_df = _extract_features(features)

        if model_type == 'logistic':
            prediction = models['logistic'].predict(features_df)
            probabilities = models['logistic'].predict_proba(features_df)
            logging.info(f"Logistic prediction: {prediction[0]}, Probabilities: {probabilities[0]}")
            return _create_response({
                'prediction': int(prediction[0]),
                'probabilities': probabilities.tolist()
            })
        else: # Handle clustering models (dbscan, kmeans)
            transformed_features = _preprocess_features(features_df)
            cluster = models[model_type].predict(transformed_features)
            logging.info(f"{model_type.upper()} cluster prediction: {cluster[0]}")
            return _create_response({'cluster': int(cluster[0])})

    except KeyError as e:
        logging.error(f"Feature error: {e}")
        return _create_response({'error': str(e)}, 400)
    except Exception as e:
        logging.error(f"An unexpected error occurred: {e}", exc_info=True)
        return _create_response({'error': 'An unexpected server error occurred.'}, 500)

# --- Main Execution ---
if __name__ == '__main__':
    # Note: For production, use a WSGI server like Gunicorn instead of the Flask dev server.
    # Example: gunicorn --bind 0.0.0.0:5000 app:app
    app.run(debug=False)