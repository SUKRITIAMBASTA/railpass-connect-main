import { jsPDF } from "jspdf";
import { toast } from "sonner";

export const downloadTicket = (booking: any) => {
  if (!booking) {
    toast.error("Cannot download ticket: Booking data is missing.");
    return;
  }

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 10;
  const contentWidth = pageWidth - (margin * 2);
  
  const pnr = booking.pnr || "PENDING";

  // IRCTC Blue Header
  doc.setFillColor(0, 51, 153);
  doc.rect(margin, 10, contentWidth, 25, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("INDIAN RAILWAYS", margin + 5, 22);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Electronic Reservation Slip (Personal User)", margin + 5, 30);
  
  doc.setFontSize(8);
  doc.text("RAILPASS CONNECT", pageWidth - margin - 35, 20);
  doc.setFontSize(14);
  doc.text("e-Ticket", pageWidth - margin - 35, 30);

  let currentY = 40;

  // Main Info Box
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 51, 153);
  doc.setLineWidth(0.5);
  doc.rect(margin, currentY, contentWidth, 30);
  
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(`PNR No: ${pnr}`, margin + 5, currentY + 10);
  doc.text(`Train: ${booking.train?.trainNumber || "—"} / ${booking.train?.trainName || "Unknown Train"}`, margin + 5, currentY + 18);
  doc.text(`Quota: ${booking.isTatkal ? "TATKAL" : "GENERAL"}`, margin + 5, currentY + 26);
  
  const txnId = booking.id ? `TXN${booking.id.toString().substring(0, 8).toUpperCase()}` : "INTERNAL";
  doc.text(`Transaction ID: ${txnId}`, margin + 110, currentY + 10);
  doc.text(`Date of Booking: ${new Date().toLocaleDateString()}`, margin + 110, currentY + 18);
  doc.text(`Class: ${booking.coach?.coachType || booking.coachType || "N/A"}`, margin + 110, currentY + 26);

  currentY += 35;

  // Journey Table
  doc.setFillColor(230, 240, 255);
  doc.rect(margin, currentY, contentWidth, 10, "F");
  doc.setDrawColor(200, 200, 200);
  doc.rect(margin, currentY, contentWidth, 20);
  
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("From", margin + 5, currentY + 7);
  doc.text("To", margin + 60, currentY + 7);
  doc.text("Date of Journey", margin + 115, currentY + 7);
  doc.text("Distance (Approx)", margin + 155, currentY + 7);

  doc.setFont("helvetica", "normal");
  doc.text(booking.train?.source || booking.source || "N/A", margin + 5, currentY + 15);
  doc.text(booking.train?.destination || booking.destination || "N/A", margin + 60, currentY + 15);
  doc.text(booking.travelDate || "—", margin + 115, currentY + 15);
  doc.text("425 KM", margin + 155, currentY + 15);

  currentY += 25;

  // Passenger Table Header
  doc.setFillColor(0, 51, 153);
  doc.rect(margin, currentY, contentWidth, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text("S.No", margin + 2, currentY + 5);
  doc.text("Name", margin + 15, currentY + 5);
  doc.text("Age", margin + 80, currentY + 5);
  doc.text("Gender", margin + 100, currentY + 5);
  doc.text("Status", margin + 130, currentY + 5);
  doc.text("Coach/Seat/Berth", margin + 165, currentY + 5);

  currentY += 8;
  doc.setTextColor(0,0,0);
  const passengers = booking.passengers || [];
  
  if (passengers.length > 0) {
    passengers.forEach((p: any, idx: number) => {
      doc.text((idx + 1).toString(), margin + 2, currentY + 6);
      doc.text(p.name || "N/A", margin + 15, currentY + 6);
      doc.text(p.age?.toString() || "—", margin + 80, currentY + 6);
      doc.text(p.gender || "—", margin + 100, currentY + 6);
      doc.text("Confirmed", margin + 130, currentY + 6);
      doc.text(`${booking.coach?.coachName || "GN"} / ${idx + 22} / ${p.seatPriority?.replace('_', ' ') || 'UB'}`, margin + 165, currentY + 6);
      
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, currentY + 9, margin + contentWidth, currentY + 9);
      currentY += 9;
    });
  } else {
    doc.text("No passenger details available", margin + 15, currentY + 6);
    currentY += 9;
  }

  currentY += 10;

  // Fare Details
  const fare = booking.totalFare || 0;
  doc.setFont("helvetica", "bold");
  doc.text("FARE DETAILS", margin, currentY);
  currentY += 4;
  doc.setDrawColor(0, 51, 153);
  doc.rect(margin, currentY, contentWidth, 15);
  doc.setFont("helvetica", "normal");
  doc.text(`Total Fare (all inclusive): Rs. ${Number(fare).toFixed(2)}`, margin + 5, currentY + 10);
  doc.text(`(Rupees ${fare > 0 ? "Only" : "Zero Only"})`, pageWidth - margin - 50, currentY + 10);

  currentY += 25;

  // Footer / Instructions
  doc.setFontSize(7);
  doc.setTextColor(50, 50, 50);
  doc.setFont("helvetica", "bold");
  doc.text("INSTRUCTIONS / NOTES:", margin, currentY);
  currentY += 4;
  doc.setFont("helvetica", "normal");
  const notes = [
    "1. This ticket is valid only with original Identity proof.",
    "2. Avoid using plastic. Keep the environment clean.",
    "3. PNR mentioned above is for reference only until travel.",
    "4. For any help, call 139 or visit your nearest station."
  ];
  notes.forEach(note => {
    doc.text(note, margin, currentY);
    currentY += 4;
  });

  doc.save(`Ticket_PNR_${pnr}.pdf`);
  toast.success("e-Ticket (IRCTC Format) downloaded!");
};
