// --- DOM Elements ---
const form = document.getElementById('prediction-form');
const resultsContainer = document.getElementById('prediction-results');

// --- App Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    // You can initialize charts with default data here if needed
});

/**
 * Initializes all event listeners for the application.
 */
function initializeEventListeners() {
    form.addEventListener('submit', handleFormSubmit);
}

/**
 * Handles the form submission, prevents default behavior, and triggers prediction.
 * @param {Event} event - The form submission event.
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    const modelType = event.submitter.dataset.model;
    if (!modelType) return;

    if (!validateForm()) {
        updateUIForValidationError();
        return;
    }

    const payload = createApiPayload(modelType);
    updateUIForLoading(modelType);

    try {
        const result = await fetchPrediction(payload);
        updateUIForSuccess(modelType, result);
    } catch (error) {
        updateUIForError(error);
    }
}

/**
 * Validates the prediction form.
 * @returns {boolean} - True if the form is valid, false otherwise.
 */
function validateForm() {
    return form.checkValidity();
}

/**
 * Creates the payload object for the API request.
 * @param {string} modelType - The type of model for the prediction.
 * @returns {object} - The payload for the API.
 */
function createApiPayload(modelType) {
    const features = {};
    const formData = new FormData(form);
    for (const [key, value] of formData.entries()) {
        const element = document.getElementById(key);
        // Convert to number if the input type is number
        features[element.labels[0].innerText] = element.type === 'number' ? parseFloat(value) : value;
    }
    
    // The backend expects specific keys, so we need to map the labels to the keys
    const mappedFeatures = {
        'Days for shipping (real)': parseFloat(document.getElementById('days-for-shipping-real').value),
        'Days for shipment (scheduled)': parseFloat(document.getElementById('days-for-shipment-scheduled').value),
        'Shipping Mode': document.getElementById('shipping-mode').value,
        'Order City': document.getElementById('order-city').value,
        'Order State': document.getElementById('order-state').value,
        'Order Country': document.getElementById('order-country').value,
        'Market': document.getElementById('market').value,
        'Order Item Quantity': parseInt(document.getElementById('order-item-quantity').value),
        'Product Category Id': parseInt(document.getElementById('product-category-id').value),
        'Department Name': document.getElementById('department-name').value,
        'delay_days': parseFloat(document.getElementById('delay-days').value)
    };

    return {
        model: modelType,
        features: mappedFeatures
    };
}

/**
 * Fetches the prediction from the backend API.
 * @param {object} payload - The data to send to the API.
 * @returns {Promise<object>} - The JSON response from the API.
 */
async function fetchPrediction(payload) {
    const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
    }

    return response.json();
}


// --- UI Update Functions ---

function updateUIForValidationError() {
    let firstInvalidField = null;
    for (const element of form.elements) {
        if (!element.validity.valid) {
            firstInvalidField = element;
            break;
        }
    }
    const fieldName = firstInvalidField.previousElementSibling ? firstInvalidField.previousElementSibling.innerText : 'a required field';
    resultsContainer.innerHTML = `
        <div class="error-message" role="alert">
            <strong class="font-bold">Validation Error:</strong>
            <span class="block sm:inline">Please fill out ${fieldName}. All fields are required.</span>
        </div>`;
    firstInvalidField.focus();
}

function updateUIForLoading(modelType) {
    resultsContainer.innerHTML = `
        <div class="loading-state flex items-center justify-center">
            <div class="loading-spinner"></div>
            <p class="ml-3 text-white/80">Calculating with ${modelType} model...</p>
        </div>`;
}

function updateUIForSuccess(modelType, result) {
    let modelName, predictionText;

    if (modelType === 'logistic') {
        modelName = 'Logistic Regression';
        const isHighRisk = result.prediction === 1;
        const confidence = Math.round(Math.max(...result.probabilities[0]) * 100);
        predictionText = `Prediction: <span class="${isHighRisk ? 'text-red-400' : 'text-green-400'}">${isHighRisk ? 'High Risk' : 'Low Risk'}</span> (Confidence: ${confidence}%)`;
    } else {
        modelName = modelType === 'hdbscan' ? 'HDBSCAN Clustering' : 'K-Means Clustering';
        const colorClass = modelType === 'hdbscan' ? 'text-teal-400' : 'text-amber-400';
        predictionText = `Assigned to Cluster: <span class="${colorClass}">${result.cluster}</span>`;
    }

    resultsContainer.innerHTML = `
        <div class="success-message" role="alert">
            <strong class="font-bold">${modelName} Result:</strong>
            <span class="block sm:inline ml-2 text-2xl font-bold text-white">${predictionText}</span>
        </div>`;
}

function updateUIForError(error) {
    console.error('Prediction Error:', error);
    resultsContainer.innerHTML = `
        <div class="error-message" role="alert">
            <strong class="font-bold">Request Failed:</strong>
            <span class="block sm:inline">${error.message}. Please ensure the backend is running.</span>
        </div>`;
}
