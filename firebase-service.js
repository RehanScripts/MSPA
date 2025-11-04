// ==============================================
// Firebase Service - Invoice Management
// ==============================================

/**
 * Save invoice to Firebase Firestore
 */
async function saveInvoiceToFirebase(invoiceData) {
    try {
        // Log the incoming data for debugging
        console.log('📦 Received invoice data:', invoiceData);

        // Validate invoiceData exists
        if (!invoiceData) {
            throw new Error('Invoice data is required');
        }

        const {
            invoiceInfo,
            companyInfo,
            clientInfo,
            lineItems,
            notes,
            logo
        } = invoiceData;

        // Extract invoice info with fallbacks
        let invoiceNumber, invoiceDate, dueDate;

        if (invoiceInfo) {
            invoiceNumber = invoiceInfo.number;
            invoiceDate = invoiceInfo.date;
            dueDate = invoiceInfo.dueDate;
        } else {
            // Fallback to direct properties
            invoiceNumber = invoiceData.invoiceNumber;
            invoiceDate = invoiceData.invoiceDate;
            dueDate = invoiceData.dueDate;
        }

        // Validate required fields
        if (!invoiceNumber || invoiceNumber === '') {
            throw new Error('Invoice number is required. Please generate an invoice number.');
        }
        if (!invoiceDate || invoiceDate === '') {
            throw new Error('Invoice date is required');
        }
        if (!dueDate || dueDate === '') {
            throw new Error('Due date is required');
        }
        if (!companyInfo || !companyInfo.name) {
            throw new Error('Company name is required');
        }
        if (!clientInfo || !clientInfo.name) {
            throw new Error('Client name is required');
        }
        if (!lineItems || lineItems.length === 0) {
            throw new Error('At least one line item is required');
        }

        console.log('✅ Validation passed');
        console.log('📄 Invoice Number:', invoiceNumber);

        // Calculate totals
        const subtotal = lineItems.reduce((sum, item) => sum + (item.subtotal || 0), 0);
        const taxTotal = lineItems.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
        const grandTotal = lineItems.reduce((sum, item) => sum + (item.total || 0), 0);

        // Prepare invoice document
        const invoice = {
            invoiceNumber: invoiceNumber,
            invoiceDate: invoiceDate,
            dueDate: dueDate,
            companyInfo: {
                name: companyInfo.name || '',
                address: companyInfo.address || '',
                email: companyInfo.email || '',
                phone: companyInfo.phone || ''
            },
            clientInfo: {
                name: clientInfo.name || '',
                address: clientInfo.address || '',
                email: clientInfo.email || '',
                phone: clientInfo.phone || ''
            },
            lineItems: lineItems,
            totals: {
                subtotal: subtotal,
                tax: taxTotal,
                total: grandTotal
            },
            notes: notes || '',
            logo: logo || null,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        console.log('💾 Prepared invoice document:', invoice);

        // Check if invoice number already exists (only if we have a valid invoice number)
        if (invoiceNumber && invoiceNumber !== '') {
            console.log('🔍 Checking for duplicate invoice number...');
            const existingInvoice = await invoicesCollection
                .where('invoiceNumber', '==', invoiceNumber)
                .get();

            if (!existingInvoice.empty) {
                throw new Error(`Invoice number ${invoiceNumber} already exists`);
            }
            console.log('✅ No duplicate found');
        }

        // Save to Firestore
        const docRef = await invoicesCollection.add(invoice);

        // Log the creation
        await logInvoiceAction(invoiceNumber, 'CREATED', `Invoice created with ${lineItems.length} items`, {
            invoiceId: docRef.id,
            total: grandTotal
        });

        return {
            success: true,
            invoiceId: docRef.id,
            invoiceNumber: invoiceNumber,
            message: 'Invoice saved successfully to Firebase'
        };

    } catch (error) {
        console.error('Error saving invoice to Firebase:', error);
        throw error;
    }
}

/**
 * Get all invoices from Firebase
 */
async function getAllInvoices(limit = 50) {
    try {
        const snapshot = await invoicesCollection
            .orderBy('createdAt', 'desc')
            .limit(limit)
            .get();

        const invoices = [];
        snapshot.forEach(doc => {
            invoices.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return invoices;
    } catch (error) {
        console.error('Error fetching invoices:', error);
        throw error;
    }
}

/**
 * Get a single invoice by ID
 */
async function getInvoiceById(invoiceId) {
    try {
        const doc = await invoicesCollection.doc(invoiceId).get();
        
        if (!doc.exists) {
            throw new Error('Invoice not found');
        }

        return {
            id: doc.id,
            ...doc.data()
        };
    } catch (error) {
        console.error('Error fetching invoice:', error);
        throw error;
    }
}

/**
 * Get invoice by invoice number
 */
async function getInvoiceByNumber(invoiceNumber) {
    try {
        const snapshot = await invoicesCollection
            .where('invoiceNumber', '==', invoiceNumber)
            .get();

        if (snapshot.empty) {
            throw new Error('Invoice not found');
        }

        const doc = snapshot.docs[0];
        return {
            id: doc.id,
            ...doc.data()
        };
    } catch (error) {
        console.error('Error fetching invoice:', error);
        throw error;
    }
}

/**
 * Update an existing invoice
 */
async function updateInvoice(invoiceId, updates) {
    try {
        await invoicesCollection.doc(invoiceId).update({
            ...updates,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        // Log the update
        const invoice = await getInvoiceById(invoiceId);
        await logInvoiceAction(
            invoice.invoiceNumber,
            'UPDATED',
            'Invoice details updated',
            { invoiceId }
        );

        return {
            success: true,
            message: 'Invoice updated successfully'
        };
    } catch (error) {
        console.error('Error updating invoice:', error);
        throw error;
    }
}

/**
 * Delete an invoice
 */
async function deleteInvoice(invoiceId) {
    try {
        const invoice = await getInvoiceById(invoiceId);
        
        await invoicesCollection.doc(invoiceId).delete();

        // Log the deletion
        await logInvoiceAction(
            invoice.invoiceNumber,
            'DELETED',
            'Invoice deleted',
            { invoiceId }
        );

        return {
            success: true,
            message: 'Invoice deleted successfully'
        };
    } catch (error) {
        console.error('Error deleting invoice:', error);
        throw error;
    }
}

/**
 * Search invoices
 */
async function searchInvoices(searchTerm) {
    try {
        // Note: Firestore doesn't support full-text search natively
        // This is a simple implementation that searches by invoice number prefix
        const snapshot = await invoicesCollection
            .where('invoiceNumber', '>=', searchTerm)
            .where('invoiceNumber', '<=', searchTerm + '\uf8ff')
            .orderBy('invoiceNumber')
            .limit(20)
            .get();

        const invoices = [];
        snapshot.forEach(doc => {
            invoices.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return invoices;
    } catch (error) {
        console.error('Error searching invoices:', error);
        throw error;
    }
}

/**
 * Log invoice action
 */
async function logInvoiceAction(invoiceNumber, action, details, metadata = {}) {
    try {
        await logsCollection.add({
            invoiceNumber,
            action,
            details,
            metadata,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error('Error logging action:', error);
        // Don't throw error for logging failures
    }
}

/**
 * Get logs for an invoice
 */
async function getInvoiceLogs(invoiceNumber, limit = 50) {
    try {
        const snapshot = await logsCollection
            .where('invoiceNumber', '==', invoiceNumber)
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();

        const logs = [];
        snapshot.forEach(doc => {
            logs.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return logs;
    } catch (error) {
        console.error('Error fetching logs:', error);
        throw error;
    }
}

/**
 * Get all logs (for admin/history view)
 */
async function getAllLogs(limit = 100) {
    try {
        const snapshot = await logsCollection
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();

        const logs = [];
        snapshot.forEach(doc => {
            logs.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return logs;
    } catch (error) {
        console.error('Error fetching all logs:', error);
        throw error;
    }
}

/**
 * Get invoice statistics
 */
async function getInvoiceStats() {
    try {
        const snapshot = await invoicesCollection.get();
        
        let totalInvoices = 0;
        let totalAmount = 0;
        let paidAmount = 0;
        let pendingAmount = 0;

        snapshot.forEach(doc => {
            const data = doc.data();
            totalInvoices++;
            totalAmount += data.totals?.total || 0;
            
            // You can add payment status tracking if needed
            if (data.status === 'paid') {
                paidAmount += data.totals?.total || 0;
            } else {
                pendingAmount += data.totals?.total || 0;
            }
        });

        return {
            totalInvoices,
            totalAmount,
            paidAmount,
            pendingAmount
        };
    } catch (error) {
        console.error('Error fetching stats:', error);
        throw error;
    }
}

/**
 * Download invoice as PDF (using existing functionality)
 */
async function downloadInvoiceAsPDF(invoiceId) {
    try {
        const invoice = await getInvoiceById(invoiceId);
        
        // Log the download
        await logInvoiceAction(
            invoice.invoiceNumber,
            'DOWNLOADED',
            'Invoice PDF downloaded',
            { invoiceId }
        );

        return invoice;
    } catch (error) {
        console.error('Error downloading invoice:', error);
        throw error;
    }
}
