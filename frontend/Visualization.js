/**
 * @namespace Visualization
 * This module handles the creation and management of charts using Chart.js.
 */
const Visualization = (() => {
    const chartInstances = {};

    /**
     * Creates or updates a chart.
     * @param {string} chartId - The ID of the canvas element.
     * @param {string} chartType - The type of chart (e.g., 'bar', 'line', 'doughnut').
     * @param {object} data - The data object for the chart.
     * @param {object} options - The options object for the chart.
     */
    function createOrUpdateChart(chartId, chartType, data, options) {
        const ctx = document.getElementById(chartId);
        if (!ctx) {
            console.error(`Chart canvas with id ${chartId} not found.`);
            return;
        }

        if (chartInstances[chartId]) {
            chartInstances[chartId].destroy();
        }

        chartInstances[chartId] = new Chart(ctx, {
            type: chartType,
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                ...options
            }
        });
    }

    // You can add more specific chart creation functions here.
    // For example, a function to create the main analytics chart:
    function createMainAnalyticsChart(data) {
        const options = {
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true }
            }
        };
        createOrUpdateChart('mainChart', 'bar', data, options);
    }
    
    function createDistributionChart(data) {
        const options = {
             plugins: {
                legend: { display: true, position: 'right' },
            }
        };
        createOrUpdateChart('distributionChart', 'doughnut', data, options);
    }

    return {
        createMainAnalyticsChart,
        createDistributionChart
    };
})();

// Example of how to use the Visualization module when you have data
document.addEventListener('DOMContentLoaded', () => {
    // Example data - replace with data from your API calls
    const sampleBarData = {
        labels: ['January', 'February', 'March', 'April', 'May'],
        datasets: [{
            label: 'Risk Score',
            data: [65, 59, 80, 81, 56],
            backgroundColor: 'rgba(59, 130, 246, 0.5)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1
        }]
    };
    
    const sampleDoughnutData = {
        labels: ['On-Time', 'Delayed'],
        datasets: [{
            data: [85, 15],
            backgroundColor: ['rgba(16, 185, 129, 0.7)', 'rgba(239, 68, 68, 0.7)'],
            borderColor: ['rgba(16, 185, 129, 1)', 'rgba(239, 68, 68, 1)'],
            borderWidth: 1
        }]
    };

    Visualization.createMainAnalyticsChart(sampleBarData);
    Visualization.createDistributionChart(sampleDoughnutData);
});
