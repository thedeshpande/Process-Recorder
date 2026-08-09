(function () {
    window.generatePDF = async function (steps) {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            console.error("[Process Recorder] jsPDF library is not loaded.");
            alert("Unable to generate PDF. Please ensure jsPDF is loaded.");
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        let currentY = margin;

        // Title Page
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("PROCESS DOCUMENTATION", pageWidth / 2, currentY, { align: "center" });
        currentY += 10;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100); 
        doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, currentY, { align: "center" });
        currentY += 20;
        doc.setTextColor(0, 0, 0); 

        for (let i = 0; i < steps.length; i++) {
            const step = steps[i];

            if (currentY > pageHeight - 30) {
                doc.addPage();
                currentY = margin;
            }

            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text(`Step ${step.sequence}`, margin, currentY);
            currentY += 8;

            doc.setFontSize(12);
            doc.setFont("helvetica", "normal");
            const splitDesc = doc.splitTextToSize(step.description, contentWidth);
            
            if (currentY + (splitDesc.length * 6) > pageHeight - 20) {
                doc.addPage();
                currentY = margin;
            }
            
            doc.text(splitDesc, margin, currentY);
            currentY += (splitDesc.length * 6) + 5; 

            // Only attempt to render a screenshot if the data physically exists
            if (step.screenshot) {
                try {
                    const imgProps = doc.getImageProperties(step.screenshot);
                    const imgRatio = imgProps.height / imgProps.width;
                    const renderWidth = contentWidth; 
                    const renderHeight = contentWidth * imgRatio; 

                    if (currentY + renderHeight > pageHeight - margin) {
                        doc.addPage();
                        currentY = margin;
                        
                        doc.setFontSize(10);
                        doc.setFont("helvetica", "italic");
                        doc.setTextColor(150, 150, 150);
                        doc.text(`Step ${step.sequence} (Screenshot)`, margin, currentY);
                        doc.setTextColor(0, 0, 0);
                        currentY += 6;
                    }

                    doc.setDrawColor(200, 200, 200);
                    doc.setLineWidth(0.5);
                    doc.rect(margin, currentY, renderWidth, renderHeight); 
                    doc.addImage(step.screenshot, 'JPEG', margin, currentY, renderWidth, renderHeight);
                    
                    currentY += renderHeight + 15; 

                } catch (e) {
                    console.error("[Process Recorder] Image rendering failed", e);
                    currentY += 10;
                }
            } else {
                // Compact spacing for text-only workflows
                currentY += 5;
            }
        }

        doc.save("Process_Documentation.pdf");
    };
})();