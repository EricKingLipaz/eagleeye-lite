import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { db } from '../db/db';

export const generateDailyReport = async () => {
    const doc = new jsPDF();
    const now = new Date();
    const timestamp = now.toISOString();
    const dateStr = now.toISOString().split('T')[0];

    // Title
    doc.setFontSize(18);
    doc.text('EagleEye Lite - Daily Operation Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${timestamp}`, 14, 30);
    doc.text(`Device ID: LOCAL_DEVICE`, 14, 36);

    // 1. Vehicle Activity
    const startOfDay = new Date(dateStr).toISOString();
    const vehicles = await db.vehicleLogs.where('timestamp').above(startOfDay).toArray();

    doc.setFontSize(14);
    doc.text(`Vehicle Activity (${vehicles.length})`, 14, 50);

    const vehicleRows = vehicles.map(v => [
        new Date(v.timestamp).toLocaleTimeString(),
        v.plateNumber,
        //@ts-ignore
        v.status,
        v.guardName
    ]);

    autoTable(doc, {
        startY: 55,
        head: [['Time', 'Plate', 'Action', 'Guard']],
        body: vehicleRows,
    });

    // 2. OB Entries
    //@ts-ignore
    const lastY = doc.lastAutoTable.finalY || 60;
    const obEntries = await db.obEntries.where('timestamp').above(startOfDay).toArray();

    doc.text(`Occurrence Book (${obEntries.length})`, 14, lastY + 15);

    const obRows = obEntries.map(o => [
        new Date(o.timestamp).toLocaleTimeString(),
        o.category,
        o.details,
        o.guardName
    ]);

    autoTable(doc, {
        startY: lastY + 20,
        head: [['Time', 'Category', 'Details', 'Guard']],
        body: obRows,
    });

    // 3. Pulse Checks
    //@ts-ignore
    const finalY = doc.lastAutoTable.finalY || lastY + 30;
    const pulses = await db.pulseChecks.where('timestamp').above(startOfDay).toArray();
    const missedCount = pulses.filter(p => p.missed).length;

    doc.text(`Guard Accountability`, 14, finalY + 15);
    doc.setFontSize(10);
    doc.text(`Total Checks: ${pulses.length} | Missed: ${missedCount}`, 14, finalY + 22);

    // Save the PDF
    doc.save(`EagleEye_Report_${dateStr}.pdf`);

    return doc;
};
