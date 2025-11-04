// ==============================================
// Invoice Generator - Main JavaScript
// ==============================================

// State Management
const invoiceState = {
    lineItems: [],
    logoDataURL: null,
    companyInfo: {},
    clientInfo: {},
    invoiceInfo: {},
    notes: ''
};

// ==============================================
// Initialization
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadFromLocalStorage();
});

/**
 * Initialize the application
 */
function initializeApp() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('invoice-date').value = today;
    
    // Set due date to 30 days from today
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    document.getElementById('due-date').value = dueDate.toISOString().split('T')[0];
    
    // Generate initial invoice number
    generateInvoiceNumber();
    
    // Add first line item
    addLineItem();
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Logo upload
    document.getElementById('logo-input').addEventListener('change', handleLogoUpload);
    document.getElementById('remove-logo').addEventListener('click', removeLogo);
    
    // Invoice number generation
    document.getElementById('generate-invoice-number').addEventListener('click', generateInvoiceNumber);
    
    // Line items
    document.getElementById('add-line-item').addEventListener('click', addLineItem);
    
    // Action buttons
    document.getElementById('preview-invoice').addEventListener('click', previewInvoice);
    document.getElementById('download-pdf').addEventListener('click', downloadPDF);
    document.getElementById('save-invoice').addEventListener('click', saveToLocalStorage);
    document.getElementById('clear-form').addEventListener('click', clearForm);
    
    // Auto-save on input changes (debounced)
    const inputs = document.querySelectorAll('.input-field');
    inputs.forEach(input => {
        input.addEventListener('input', debounce(autoSave, 1000));
    });
}

// ==============================================
// Logo Handling
// ==============================================

/**
 * Handle logo file upload
 */
async function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('Please upload a valid image file');
        return;
    }
    
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
    }
    
    try {
        const reader = new FileReader();
        reader.onload = (e) => {
            const logoPreview = document.getElementById('logo-preview');
            const logoPlaceholder = document.getElementById('logo-placeholder');
            const removeBtn = document.getElementById('remove-logo');
            
            invoiceState.logoDataURL = e.target.result;
            logoPreview.src = e.target.result;
            logoPreview.style.display = 'block';
            logoPlaceholder.style.display = 'none';
            removeBtn.style.display = 'inline-block';
        };
        reader.readAsDataURL(file);
    } catch (error) {
        console.error('Error uploading logo:', error);
        alert('Failed to upload logo. Please try again.');
    }
}

/**
 * Remove uploaded logo
 */
function removeLogo() {
    const logoPreview = document.getElementById('logo-preview');
    const logoPlaceholder = document.getElementById('logo-placeholder');
    const removeBtn = document.getElementById('remove-logo');
    const logoInput = document.getElementById('logo-input');
    
    invoiceState.logoDataURL = null;
    logoPreview.src = '';
    logoPreview.style.display = 'none';
    logoPlaceholder.style.display = 'block';
    removeBtn.style.display = 'none';
    logoInput.value = '';
}

// ==============================================
// Invoice Number Generation
// ==============================================

/**
 * Generate unique invoice number
 */
function generateInvoiceNumber() {
    const prefix = 'INV';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    const invoiceNumber = `${prefix}-${year}${month}-${random}`;
    document.getElementById('invoice-number').value = invoiceNumber;
}

// ==============================================
// Line Items Management
// ==============================================

/**
 * Add a new line item
 */
function addLineItem() {
    const container = document.getElementById('line-items-container');
    const itemIndex = container.children.length;
    
    const lineItemHTML = `
        <div class="line-item" data-index="${itemIndex}">
            <div class="line-item-header">
                <h4>Item ${itemIndex + 1}</h4>
                <button class="btn-danger remove-line-item" data-index="${itemIndex}">Remove</button>
            </div>
            <div class="line-item-grid">
                <input type="text" class="input-field item-description" placeholder="Description" data-index="${itemIndex}">
                <input type="number" class="input-field item-quantity" placeholder="Qty" min="1" value="1" data-index="${itemIndex}">
                <input type="number" class="input-field item-rate" placeholder="Rate" min="0" step="0.01" value="0" data-index="${itemIndex}">
                <input type="number" class="input-field item-tax" placeholder="Tax %" min="0" max="100" step="0.01" value="0" data-index="${itemIndex}">
            </div>
            <div class="line-item-total">
                Amount: $<span class="item-amount" data-index="${itemIndex}">0.00</span>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', lineItemHTML);
    
    // Add event listeners to the new line item
    const lineItem = container.lastElementChild;
    lineItem.querySelector('.remove-line-item').addEventListener('click', removeLineItem);
    
    // Add calculation listeners
    const inputs = lineItem.querySelectorAll('.item-quantity, .item-rate, .item-tax');
    inputs.forEach(input => {
        input.addEventListener('input', () => calculateLineItemTotal(itemIndex));
    });
}

/**
 * Remove a line item
 */
function removeLineItem(event) {
    const index = parseInt(event.target.dataset.index);
    const lineItem = document.querySelector(`.line-item[data-index="${index}"]`);
    
    if (document.querySelectorAll('.line-item').length <= 1) {
        alert('You must have at least one line item');
        return;
    }
    
    lineItem.remove();
    updateLineItemNumbers();
}

/**
 * Update line item numbers after removal
 */
function updateLineItemNumbers() {
    const lineItems = document.querySelectorAll('.line-item');
    lineItems.forEach((item, index) => {
        item.dataset.index = index;
        item.querySelector('h4').textContent = `Item ${index + 1}`;
        
        // Update all data-index attributes
        const elements = item.querySelectorAll('[data-index]');
        elements.forEach(el => {
            el.dataset.index = index;
        });
    });
}

/**
 * Calculate line item total
 */
function calculateLineItemTotal(index) {
    const quantity = parseFloat(document.querySelector(`.item-quantity[data-index="${index}"]`)?.value) || 0;
    const rate = parseFloat(document.querySelector(`.item-rate[data-index="${index}"]`)?.value) || 0;
    const taxPercent = parseFloat(document.querySelector(`.item-tax[data-index="${index}"]`)?.value) || 0;
    
    const subtotal = quantity * rate;
    const taxAmount = subtotal * (taxPercent / 100);
    const total = subtotal + taxAmount;
    
    const amountElement = document.querySelector(`.item-amount[data-index="${index}"]`);
    if (amountElement) {
        amountElement.textContent = total.toFixed(2);
    }
}

// ==============================================
// Invoice Preview Generation
// ==============================================

/**
 * Generate and display invoice preview
 */
function previewInvoice() {
    // Collect all form data
    const data = collectFormData();
    
    // Validate required fields
    if (!validateFormData(data)) {
        return;
    }
    
    // Generate invoice HTML
    const invoiceHTML = generateInvoiceHTML(data);
    
    // Display invoice
    const previewContainer = document.getElementById('invoice-preview');
    previewContainer.innerHTML = invoiceHTML;
    
    // Smooth scroll to preview on mobile
    if (window.innerWidth <= 1024) {
        previewContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/**
 * Collect all form data
 */
function collectFormData() {
    // Company info
    const companyInfo = {
        name: document.getElementById('company-name').value,
        address: document.getElementById('company-address').value,
        email: document.getElementById('company-email').value,
        phone: document.getElementById('company-phone').value
    };
    
    // Client info
    const clientInfo = {
        name: document.getElementById('client-name').value,
        address: document.getElementById('client-address').value,
        email: document.getElementById('client-email').value,
        phone: document.getElementById('client-phone').value
    };
    
    // Invoice info
    const invoiceInfo = {
        number: document.getElementById('invoice-number').value,
        date: document.getElementById('invoice-date').value,
        dueDate: document.getElementById('due-date').value
    };
    
    // Line items
    const lineItems = [];
    const lineItemElements = document.querySelectorAll('.line-item');
    
    lineItemElements.forEach((item, index) => {
        const description = document.querySelector(`.item-description[data-index="${index}"]`)?.value || '';
        const quantity = parseFloat(document.querySelector(`.item-quantity[data-index="${index}"]`)?.value) || 0;
        const rate = parseFloat(document.querySelector(`.item-rate[data-index="${index}"]`)?.value) || 0;
        const taxPercent = parseFloat(document.querySelector(`.item-tax[data-index="${index}"]`)?.value) || 0;
        
        if (description || quantity > 0 || rate > 0) {
            const subtotal = quantity * rate;
            const taxAmount = subtotal * (taxPercent / 100);
            const total = subtotal + taxAmount;
            
            lineItems.push({
                description,
                quantity,
                rate,
                taxPercent,
                subtotal,
                taxAmount,
                total
            });
        }
    });
    
    // Notes
    const notes = document.getElementById('invoice-notes').value;
    
    // Logo
    const logo = invoiceState.logoDataURL;
    
    return {
        companyInfo,
        clientInfo,
        invoiceInfo,
        lineItems,
        notes,
        logo
    };
}

/**
 * Validate form data
 */
function validateFormData(data) {
    if (!data.companyInfo.name) {
        alert('Please enter your company name');
        document.getElementById('company-name').focus();
        return false;
    }
    
    if (!data.clientInfo.name) {
        alert('Please enter client name');
        document.getElementById('client-name').focus();
        return false;
    }
    
    if (data.lineItems.length === 0) {
        alert('Please add at least one line item');
        return false;
    }
    
    return true;
}

/**
 * Generate invoice HTML
 */
function generateInvoiceHTML(data) {
    // Calculate totals
    const subtotal = data.lineItems.reduce((sum, item) => sum + item.subtotal, 0);
    const totalTax = data.lineItems.reduce((sum, item) => sum + item.taxAmount, 0);
    const grandTotal = data.lineItems.reduce((sum, item) => sum + item.total, 0);
    
    // Format dates
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };
    
    // Generate line items HTML
    const lineItemsHTML = data.lineItems.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(item.description)}</td>
            <td class="text-center">${item.quantity}</td>
            <td class="text-right">$${item.rate.toFixed(2)}</td>
            <td class="text-center">${item.taxPercent}%</td>
            <td class="text-right">$${item.total.toFixed(2)}</td>
        </tr>
    `).join('');
    
    return `
        <div class="invoice-header">
            <div class="invoice-logo">
                ${data.logo ? `<img src="${data.logo}" alt="Company Logo">` : ''}
            </div>
            <div class="invoice-title">
                <h1>INVOICE</h1>
                <p><strong>${data.invoiceInfo.number}</strong></p>
            </div>
        </div>
        
        <div class="invoice-info">
            <div class="invoice-info-row">
                <span><strong>Invoice Date:</strong></span>
                <span>${formatDate(data.invoiceInfo.date)}</span>
            </div>
            <div class="invoice-info-row">
                <span><strong>Due Date:</strong></span>
                <span>${formatDate(data.invoiceInfo.dueDate)}</span>
            </div>
        </div>
        
        <div class="invoice-meta">
            <div class="invoice-from">
                <h3>From:</h3>
                <p><strong>${escapeHtml(data.companyInfo.name)}</strong></p>
                ${data.companyInfo.address ? `<p>${escapeHtml(data.companyInfo.address).replace(/\n/g, '<br>')}</p>` : ''}
                ${data.companyInfo.email ? `<p>📧 ${escapeHtml(data.companyInfo.email)}</p>` : ''}
                ${data.companyInfo.phone ? `<p>📞 ${escapeHtml(data.companyInfo.phone)}</p>` : ''}
            </div>
            
            <div class="invoice-to">
                <h3>Bill To:</h3>
                <p><strong>${escapeHtml(data.clientInfo.name)}</strong></p>
                ${data.clientInfo.address ? `<p>${escapeHtml(data.clientInfo.address).replace(/\n/g, '<br>')}</p>` : ''}
                ${data.clientInfo.email ? `<p>📧 ${escapeHtml(data.clientInfo.email)}</p>` : ''}
                ${data.clientInfo.phone ? `<p>📞 ${escapeHtml(data.clientInfo.phone)}</p>` : ''}
            </div>
        </div>
        
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Description</th>
                    <th class="text-center">Qty</th>
                    <th class="text-right">Rate</th>
                    <th class="text-center">Tax</th>
                    <th class="text-right">Amount</th>
                </tr>
            </thead>
            <tbody>
                ${lineItemsHTML}
            </tbody>
        </table>
        
        <div class="invoice-totals">
            <div class="totals-table">
                <div class="totals-row">
                    <span>Subtotal:</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="totals-row">
                    <span>Tax:</span>
                    <span>$${totalTax.toFixed(2)}</span>
                </div>
                <div class="totals-row total">
                    <span>TOTAL:</span>
                    <span>$${grandTotal.toFixed(2)}</span>
                </div>
            </div>
        </div>
        
        ${data.notes ? `
            <div class="invoice-notes">
                <h4>Notes:</h4>
                <p>${escapeHtml(data.notes).replace(/\n/g, '<br>')}</p>
            </div>
        ` : ''}
    `;
}

// ==============================================
// PDF Export
// ==============================================

/**
 * Download invoice as PDF
 */
async function downloadPDF() {
    const invoicePreview = document.getElementById('invoice-preview');
    
    // Check if invoice is generated
    if (invoicePreview.querySelector('.invoice-empty-state')) {
        alert('Please preview the invoice first before downloading');
        return;
    }
    
    try {
        // Show loading state
        const downloadBtn = document.getElementById('download-pdf');
        const originalText = downloadBtn.textContent;
        downloadBtn.textContent = '⏳ Generating PDF...';
        downloadBtn.disabled = true;
        
        // Use html2canvas and jsPDF
        const canvas = await html2canvas(invoicePreview, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        
        // Get invoice number for filename
        const invoiceNumber = document.getElementById('invoice-number').value || 'invoice';
        const filename = `${invoiceNumber}.pdf`;
        
        pdf.save(filename);
        
        // Restore button state
        downloadBtn.textContent = originalText;
        downloadBtn.disabled = false;
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please try again.');
        
        // Restore button state
        const downloadBtn = document.getElementById('download-pdf');
        downloadBtn.textContent = '📥 Download PDF';
        downloadBtn.disabled = false;
    }
}

// ==============================================
// Local Storage
// ==============================================

/**
 * Save invoice data to Firebase
 */
async function saveToLocalStorage() {
    try {
        const data = collectFormData();
        
        // Validate data
        if (!validateFormData(data)) {
            return;
        }

        // Show loading state
        const saveBtn = document.getElementById('save-invoice');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = '💾 Saving...';
        saveBtn.disabled = true;

        // Save to Firebase
        const result = await saveInvoiceToFirebase(data);
        
        alert(`✅ ${result.message}\nInvoice ID: ${result.invoiceId}`);
        
        // Also save to localStorage as backup
        localStorage.setItem('invoiceData', JSON.stringify(data));
        localStorage.setItem('invoiceDataTimestamp', new Date().toISOString());
        
        // Restore button state
        saveBtn.textContent = originalText;
        saveBtn.disabled = false;
        
    } catch (error) {
        console.error('Error saving invoice:', error);
        alert(`❌ Failed to save invoice: ${error.message}`);
        
        // Restore button state
        const saveBtn = document.getElementById('save-invoice');
        saveBtn.textContent = 'Save to Database';
        saveBtn.disabled = false;
    }
}

/**
 * Load invoice data from localStorage
 */
function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem('invoiceData');
        if (!savedData) return;
        
        const data = JSON.parse(savedData);
        
        // Load company info
        if (data.companyInfo) {
            document.getElementById('company-name').value = data.companyInfo.name || '';
            document.getElementById('company-address').value = data.companyInfo.address || '';
            document.getElementById('company-email').value = data.companyInfo.email || '';
            document.getElementById('company-phone').value = data.companyInfo.phone || '';
        }
        
        // Load logo
        if (data.logo) {
            const logoPreview = document.getElementById('logo-preview');
            const logoPlaceholder = document.getElementById('logo-placeholder');
            const removeBtn = document.getElementById('remove-logo');
            
            invoiceState.logoDataURL = data.logo;
            logoPreview.src = data.logo;
            logoPreview.style.display = 'block';
            logoPlaceholder.style.display = 'none';
            removeBtn.style.display = 'inline-block';
        }
        
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

/**
 * Auto-save to localStorage (debounced)
 */
function autoSave() {
    try {
        const data = collectFormData();
        localStorage.setItem('invoiceDataDraft', JSON.stringify(data));
    } catch (error) {
        console.error('Error auto-saving:', error);
    }
}

/**
 * Clear all form data
 */
function clearForm() {
    if (!confirm('Are you sure you want to clear all data?')) {
        return;
    }
    
    // Clear all inputs
    document.querySelectorAll('.input-field').forEach(input => {
        input.value = '';
    });
    
    // Clear logo
    removeLogo();
    
    // Clear line items
    document.getElementById('line-items-container').innerHTML = '';
    
    // Clear preview
    document.getElementById('invoice-preview').innerHTML = `
        <div class="invoice-empty-state">
            <p>👈 Fill in the details and click "Preview Invoice" to see your invoice here</p>
        </div>
    `;
    
    // Reinitialize
    initializeApp();
    
    // Clear localStorage draft
    localStorage.removeItem('invoiceDataDraft');
}

// ==============================================
// Utility Functions
// ==============================================

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
