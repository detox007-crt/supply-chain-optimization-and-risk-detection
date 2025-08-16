# Supply Chain Optimization and Risk Detection

This project provides a web-based interface for supply chain predictions using machine learning models including Logistic Regression, HDBSCAN clustering, and K-Means clustering.

## Project Structure

```
├── backend/
│   ├── app.py                          # Flask backend server
│   ├── requirements.txt                # Python dependencies
│   ├── best_logistic_regression_model.pkl  # Logistic regression model
│   ├── hdbscan_model.pkl              # HDBSCAN clustering model
│   └── kmeans_model.pkl               # K-Means clustering model
├── frontend/
│   ├── index.htm                       # Main HTML interface
│   ├── script.js                       # Frontend JavaScript logic
│   ├── style.css                       # Custom styling
│   └── Visualization.js                # React visualization component
└── README.md                           # This file
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the Flask server:
   ```bash
   python app.py
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Open the `frontend/index.htm` file in a web browser
2. Or serve the frontend using a local server:
   ```bash
   cd frontend
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser

## Usage

1. Fill in the required fields in the web form:
   - Days for shipping (real)
   - Days for shipment (scheduled)
   - Order Item Quantity
   - Delay Days
   - Shipping Mode (for logistic regression)
   - Order City (for logistic regression)
   - Order State (for logistic regression)
   - Order Country (for logistic regression)
   - Market (for logistic regression)
   - Product Category Id (for logistic regression)
   - Department Name (for logistic regression)

2. Click on one of the prediction buttons:
   - **Predict Logistic Regression**: Uses all features for classification
   - **Predict HDBSCAN**: Uses numerical features for clustering
   - **Predict KMeans**: Uses numerical features for clustering

3. View the prediction results and visualizations

## Models

- **Logistic Regression**: Binary classification model for supply chain risk assessment
- **HDBSCAN**: Density-based clustering for identifying supply chain patterns
- **K-Means**: Centroid-based clustering for supply chain segmentation

## Troubleshooting

- **"Model files not found" error**: Ensure all `.pkl` model files are in the `backend/` directory
- **Connection error**: Make sure the backend Flask server is running on port 5000
- **CORS errors**: The backend includes CORS support, but ensure you're accessing the frontend from the correct URL

## Dependencies

### Backend
- Flask: Web framework
- Flask-CORS: Cross-origin resource sharing
- joblib: Model loading
- pandas: Data manipulation
- numpy: Numerical computing
- scikit-learn: Machine learning models

### Frontend
- React (CDN): UI components
- Chart.js: Data visualization
- Tailwind CSS: Styling framework
