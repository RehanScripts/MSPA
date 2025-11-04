import jsPDF from 'jspdf';

export const generateInvoicePDF = async (invoiceData) => {
  try {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let yPos = margin;

  // Helper function to add text
  const addText = (text, x, y, options = {}) => {
    pdf.setFontSize(options.fontSize || 10);
    pdf.setFont('helvetica', options.fontStyle || 'normal');
    pdf.setTextColor(options.color || '#000000');
    pdf.text(text, x, y);
  };

  // Header - Company Name
  pdf.setFillColor(26, 86, 219); // Primary blue
  pdf.rect(0, 0, pageWidth, 40, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(28);
  pdf.setFont('helvetica', 'bold');
  pdf.text('INVOICE', margin, 25);

  // Invoice Number and Date
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Invoice #: ${invoiceData.invoiceNumber}`, pageWidth - margin - 60, 20, { align: 'right' });
  pdf.text(`Date: ${invoiceData.invoiceDate}`, pageWidth - margin - 60, 27, { align: 'right' });
  pdf.text(`Due Date: ${invoiceData.dueDate}`, pageWidth - margin - 60, 34, { align: 'right' });

  yPos = 55;

  // Company Information
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('FROM:', margin, yPos);
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text(invoiceData.companyName || 'Your Company', margin, yPos + 7);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  if (invoiceData.companyEmail) {
    pdf.text(invoiceData.companyEmail, margin, yPos + 13);
  }
  if (invoiceData.companyAddress) {
    const addressLines = pdf.splitTextToSize(invoiceData.companyAddress, 80);
    pdf.text(addressLines, margin, yPos + 19);
  }

  // Client Information
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('BILL TO:', pageWidth / 2 + 10, yPos);
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text(invoiceData.clientName || 'Client Name', pageWidth / 2 + 10, yPos + 7);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  if (invoiceData.clientEmail) {
    pdf.text(invoiceData.clientEmail, pageWidth / 2 + 10, yPos + 13);
  }
  if (invoiceData.clientAddress) {
    const addressLines = pdf.splitTextToSize(invoiceData.clientAddress, 80);
    pdf.text(addressLines, pageWidth / 2 + 10, yPos + 19);
  }

  yPos += 45;

  // Line Items Table Header
  pdf.setFillColor(240, 240, 240);
  pdf.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Description', margin + 2, yPos + 7);
  pdf.text('Qty', pageWidth - margin - 80, yPos + 7);
  pdf.text('Rate', pageWidth - margin - 60, yPos + 7);
  pdf.text('Tax', pageWidth - margin - 40, yPos + 7);
  pdf.text('Amount', pageWidth - margin - 20, yPos + 7, { align: 'right' });

  yPos += 12;

  // Line Items
  pdf.setFont('helvetica', 'normal');
  invoiceData.lineItems.forEach((item, index) => {
    const subtotal = item.quantity * item.rate;
    const taxAmount = subtotal * (item.tax / 100);
    const total = subtotal + taxAmount;

    // Check if we need a new page
    if (yPos > pageHeight - 60) {
      pdf.addPage();
      yPos = margin;
    }

    // Alternate row background
    if (index % 2 === 0) {
      pdf.setFillColor(250, 250, 250);
      pdf.rect(margin, yPos - 5, pageWidth - 2 * margin, 8, 'F');
    }

    const descLines = pdf.splitTextToSize(item.description, 90);
    pdf.text(descLines, margin + 2, yPos);
    pdf.text(item.quantity.toString(), pageWidth - margin - 80, yPos);
    pdf.text(`$${item.rate.toFixed(2)}`, pageWidth - margin - 60, yPos);
    pdf.text(`${item.tax}%`, pageWidth - margin - 40, yPos);
    pdf.text(`$${total.toFixed(2)}`, pageWidth - margin - 2, yPos, { align: 'right' });

    yPos += descLines.length * 5 + 3;
  });

  yPos += 10;

  // Totals
  const totalsX = pageWidth - margin - 60;
  
  pdf.setFont('helvetica', 'normal');
  pdf.text('Subtotal:', totalsX, yPos);
  pdf.text(`$${invoiceData.totals.subtotal.toFixed(2)}`, pageWidth - margin - 2, yPos, { align: 'right' });
  
  yPos += 7;
  pdf.text('Tax:', totalsX, yPos);
  pdf.text(`$${invoiceData.totals.tax.toFixed(2)}`, pageWidth - margin - 2, yPos, { align: 'right' });
  
  yPos += 10;
  pdf.setFillColor(26, 86, 219);
  pdf.rect(totalsX - 5, yPos - 6, 70, 10, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text('TOTAL:', totalsX, yPos);
  pdf.text(`$${invoiceData.totals.total.toFixed(2)}`, pageWidth - margin - 2, yPos, { align: 'right' });

  // Notes
  if (invoiceData.notes) {
    yPos += 20;
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Notes:', margin, yPos);
    
    yPos += 5;
    pdf.setFont('helvetica', 'normal');
    const notesLines = pdf.splitTextToSize(invoiceData.notes, pageWidth - 2 * margin);
    pdf.text(notesLines, margin, yPos);
  }

  // Footer
  pdf.setFontSize(8);
  pdf.setTextColor(128, 128, 128);
  pdf.text(
    'Thank you for your business!',
    pageWidth / 2,
    pageHeight - 15,
    { align: 'center' }
  );

  // Save PDF
  pdf.save(`Invoice-${invoiceData.invoiceNumber}.pdf`);
  return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

// Simple PDF generation - no HTML to canvas conversion needed
