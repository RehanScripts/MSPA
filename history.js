// ==============================================
// Invoice History - Main JavaScript
// ==============================================

let currentInvoices = [];
let currentLogs = [];
let selectedInvoiceId = null;

// ==============================================
// Initialization
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeHistoryPage();
    setupEventListeners();
});

/**
 * Initialize the history page
 */
async function initializeHistoryPage() {
    try {
        await loadStatistics();
        await loadInvoices();
        await loadLogs();
    } catch (error) {
        console.error('Error initializing history page:', error);
        showError('Failed to load data. Please check your Firebase configuration.');
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Search
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Refresh
    document.getElementById('refresh-btn').addEventListener('click', () => {
        initializeHistoryPage();
    });

    // View toggle
    document.getElementById('table-view-btn').addEventListener('click', () => {
        showView('table');
    });
    document.getElementById('logs-view-btn').addEventListener('click', () => {
        showView('logs');
    });

    // Modal
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-download-btn').addEventListener('click', handleModalDownload);
    document.getElementById('modal-delete-btn').addEventListener('click', handleModalDelete);

    // Close modal on outside click
    document.getElementById('invoice-modal').addEventListener('click', (e) => {
        if (e.target.id === 'invoice-modal') {
            closeModal();
        }
    });
}

// ==============================================
// Data Loading Functions
// ==============================================

/**
 * Load statistics
 */
async function loadStatistics() {
    try {
        const stats = await getInvoiceStats();
        
        document.getElementById('total-invoices').textContent = stats.totalInvoices;
        document.getElementById('total-amount').textContent = formatCurrency(stats.totalAmount);
        document.getElementById('paid-amount').textContent = formatCurrency(stats.paidAmount);
        document.getElementById('pending-amount').textContent = formatCurrency(stats.pendingAmount);
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

/**
 * Load all invoices
 */
async function loadInvoices() {
    try {
        const invoices = await getAllInvoices(100);
        currentInvoices = invoices;
        renderInvoicesTable(invoices);
    } catch (error) {
        console.error('Error loading invoices:', error);
        showTableError('Failed to load invoices');
    }
}

/**
 * Load all logs
 */
async function loadLogs() {
    try {
        const logs = await getAllLogs(100);
        currentLogs = logs;
        renderLogs(logs);
    } catch (error) {
        console.error('Error loading logs:', error);
        showLogsError('Failed to load activity logs');
    }
}

/**
 * Handle search
 */
async function handleSearch() {
    const searchTerm = document.getElementById('search-input').value.trim();
    
    if (!searchTerm) {
        await loadInvoices();
        return;
    }

    try {
        const results = await searchInvoices(searchTerm);
        currentInvoices = results;
        renderInvoicesTable(results);
    } catch (error) {
        console.error('Error searching invoices:', error);
        showTableError('Search failed');
    }
}

// ==============================================
// Rendering Functions
// ==============================================

/**
 * Render invoices table
 */
function renderInvoicesTable(invoices) {
    const tbody = document.getElementById('invoices-tbody');
    
    if (!invoices || invoices.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <h3>No Invoices Found</h3>
                    <p>Start creating invoices to see them here</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = invoices.map(invoice => {
        const createdAt = invoice.createdAt ? 
            formatTimestamp(invoice.createdAt) : 'N/A';
        
        return `
            <tr>
                <td><strong>${escapeHtml(invoice.invoiceNumber)}</strong></td>
                <td>${formatDate(invoice.invoiceDate)}</td>
                <td>${formatDate(invoice.dueDate)}</td>
                <td>${escapeHtml(invoice.companyInfo?.name || 'N/A')}</td>
                <td>${escapeHtml(invoice.clientInfo?.name || 'N/A')}</td>
                <td><strong>${formatCurrency(invoice.totals?.total || 0)}</strong></td>
                <td>${createdAt}</td>
                <td>
                    <button class="action-btn view" onclick="viewInvoice('${invoice.id}')">👁️ View</button>
                    <button class="action-btn delete" onclick="confirmDeleteInvoice('${invoice.id}', '${escapeHtml(invoice.invoiceNumber)}')">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Render logs
 */
function renderLogs(logs) {
    const logsList = document.getElementById('logs-list');
    
    if (!logs || logs.length === 0) {
        logsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3>No Activity Logs</h3>
                <p>Invoice activities will appear here</p>
            </div>
        `;
        return;
    }

    logsList.innerHTML = logs.map(log => {
        const timestamp = log.timestamp ? 
            formatTimestamp(log.timestamp) : 'N/A';
        
        const actionClass = log.action.toLowerCase();
        const actionIcon = getActionIcon(log.action);
        
        return `
            <div class="log-item ${actionClass}">
                <div class="log-header">
                    <div class="log-action">
                        ${actionIcon} ${log.action}
                        <span class="log-invoice">${escapeHtml(log.invoiceNumber)}</span>
                    </div>
                    <div class="log-time">${timestamp}</div>
                </div>
                <div class="log-details">${escapeHtml(log.details || '')}</div>
            </div>
        `;
    }).join('');
}

/**
 * Get action icon
 */
function getActionIcon(action) {
    const icons = {
        'CREATED': '✨',
        'UPDATED': '✏️',
        'DELETED': '🗑️',
        'DOWNLOADED': '📥'
    };
    return icons[action] || '📌';
}

// ==============================================
// Modal Functions
// ==============================================

/**
 * View invoice details
 */
async function viewInvoice(invoiceId) {
    try {
        selectedInvoiceId = invoiceId;
        const invoice = await getInvoiceById(invoiceId);
        
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <div class="invoice-detail">
                <div class="invoice-detail-section">
                    <h3>Invoice Information</h3>
                    <div class="invoice-detail-row">
                        <strong>Invoice Number:</strong>
                        <span>${escapeHtml(invoice.invoiceNumber)}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Invoice Date:</strong>
                        <span>${formatDate(invoice.invoiceDate)}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Due Date:</strong>
                        <span>${formatDate(invoice.dueDate)}</span>
                    </div>
                </div>

                <div class="invoice-detail-section">
                    <h3>Company Information</h3>
                    <div class="invoice-detail-row">
                        <strong>Name:</strong>
                        <span>${escapeHtml(invoice.companyInfo?.name || 'N/A')}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Email:</strong>
                        <span>${escapeHtml(invoice.companyInfo?.email || 'N/A')}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Phone:</strong>
                        <span>${escapeHtml(invoice.companyInfo?.phone || 'N/A')}</span>
                    </div>
                </div>

                <div class="invoice-detail-section">
                    <h3>Client Information</h3>
                    <div class="invoice-detail-row">
                        <strong>Name:</strong>
                        <span>${escapeHtml(invoice.clientInfo?.name || 'N/A')}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Email:</strong>
                        <span>${escapeHtml(invoice.clientInfo?.email || 'N/A')}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Phone:</strong>
                        <span>${escapeHtml(invoice.clientInfo?.phone || 'N/A')}</span>
                    </div>
                </div>

                <div class="invoice-detail-section">
                    <h3>Line Items</h3>
                    ${invoice.lineItems.map((item, index) => `
                        <div class="invoice-detail-row">
                            <strong>Item ${index + 1}:</strong>
                            <span>${escapeHtml(item.description)} - Qty: ${item.quantity} × ${formatCurrency(item.rate)} = ${formatCurrency(item.total)}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="invoice-detail-section">
                    <h3>Totals</h3>
                    <div class="invoice-detail-row">
                        <strong>Subtotal:</strong>
                        <span>${formatCurrency(invoice.totals?.subtotal || 0)}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Tax:</strong>
                        <span>${formatCurrency(invoice.totals?.tax || 0)}</span>
                    </div>
                    <div class="invoice-detail-row">
                        <strong>Grand Total:</strong>
                        <span style="font-size: 1.2rem; color: var(--primary-color); font-weight: 700;">
                            ${formatCurrency(invoice.totals?.total || 0)}
                        </span>
                    </div>
                </div>

                ${invoice.notes ? `
                    <div class="invoice-detail-section">
                        <h3>Notes</h3>
                        <p>${escapeHtml(invoice.notes)}</p>
                    </div>
                ` : ''}
            </div>
        `;

        document.getElementById('invoice-modal').style.display = 'flex';
    } catch (error) {
        console.error('Error viewing invoice:', error);
        alert('Failed to load invoice details');
    }
}

/**
 * Close modal
 */
function closeModal() {
    document.getElementById('invoice-modal').style.display = 'none';
    selectedInvoiceId = null;
}

/**
 * Handle modal download
 */
async function handleModalDownload() {
    if (!selectedInvoiceId) return;

    try {
        await downloadInvoiceAsPDF(selectedInvoiceId);
        alert('✅ Invoice download logged. You can implement PDF generation here.');
    } catch (error) {
        console.error('Error downloading invoice:', error);
        alert('Failed to download invoice');
    }
}

/**
 * Handle modal delete
 */
async function handleModalDelete() {
    if (!selectedInvoiceId) return;

    const invoice = currentInvoices.find(inv => inv.id === selectedInvoiceId);
    if (invoice) {
        await confirmDeleteInvoice(selectedInvoiceId, invoice.invoiceNumber);
    }
}

/**
 * Confirm and delete invoice
 */
async function confirmDeleteInvoice(invoiceId, invoiceNumber) {
    if (!confirm(`Are you sure you want to delete invoice ${invoiceNumber}?\n\nThis action cannot be undone.`)) {
        return;
    }

    try {
        await deleteInvoice(invoiceId);
        alert('✅ Invoice deleted successfully');
        closeModal();
        await initializeHistoryPage();
    } catch (error) {
        console.error('Error deleting invoice:', error);
        alert('Failed to delete invoice');
    }
}

// ==============================================
// View Toggle
// ==============================================

/**
 * Show specific view
 */
function showView(viewType) {
    const tableView = document.getElementById('table-view');
    const logsView = document.getElementById('logs-view');
    const tableBtn = document.getElementById('table-view-btn');
    const logsBtn = document.getElementById('logs-view-btn');

    if (viewType === 'table') {
        tableView.style.display = 'block';
        logsView.style.display = 'none';
        tableBtn.classList.add('active');
        logsBtn.classList.remove('active');
    } else {
        tableView.style.display = 'none';
        logsView.style.display = 'block';
        tableBtn.classList.remove('active');
        logsBtn.classList.add('active');
    }
}

// ==============================================
// Utility Functions
// ==============================================

/**
 * Format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount || 0);
}

/**
 * Format date
 */
function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

/**
 * Format timestamp
 */
function formatTimestamp(timestamp) {
    if (!timestamp) return 'N/A';
    
    // Handle Firestore Timestamp
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show table error
 */
function showTableError(message) {
    const tbody = document.getElementById('invoices-tbody');
    tbody.innerHTML = `
        <tr>
            <td colspan="8" class="empty-state">
                <div class="empty-state-icon">⚠️</div>
                <h3>Error</h3>
                <p>${escapeHtml(message)}</p>
            </td>
        </tr>
    `;
}

/**
 * Show logs error
 */
function showLogsError(message) {
    const logsList = document.getElementById('logs-list');
    logsList.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">⚠️</div>
            <h3>Error</h3>
            <p>${escapeHtml(message)}</p>
        </div>
    `;
}

/**
 * Show general error
 */
function showError(message) {
    alert(`❌ ${message}`);
}
