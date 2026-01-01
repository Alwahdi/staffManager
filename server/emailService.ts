import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import { CashCount } from "@shared/schema";

const HR_EMAIL = process.env.HR_EMAIL || "mohawow@gmail.com";

interface CashCountFormData {
  masjidPlace?: string;
  address?: string;
  contactPhone?: string;
  purpose?: string;
  bills?: {
    ones?: string;
    fives?: string;
    tens?: string;
    twenties?: string;
    fifties?: string;
    hundreds?: string;
  };
  totalCash?: number;
  checks?: { count?: string; total?: string };
  pledges?: { count?: string; total?: string; charged?: string };
  uncollectedPledges?: string;
  square?: { count?: string; total?: string };
  zelle?: { count?: string; total?: string };
  online?: string;
  fundraiseTotal?: number;
  uncollectedPromises?: string;
  counter1?: { name?: string; signature?: string };
  counter2?: { name?: string; signature?: string };
}

export async function generateCashCountPDF(cashCount: CashCount, employeeName: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const formData = cashCount.formData as CashCountFormData;

    doc.fontSize(20).font("Helvetica-Bold").text("PUREHANDS", { align: "center" });
    doc.fontSize(16).text("Cash Count Report", { align: "center" });
    doc.moveDown();

    doc.fontSize(10).font("Helvetica");
    doc.text(`Date: ${new Date(cashCount.date).toLocaleDateString()}`);
    doc.text(`Submitted by: ${employeeName}`);
    doc.text(`Submission ID: ${cashCount.id}`);
    if (cashCount.fundraisingEventId) {
      doc.text(`Linked Event ID: ${cashCount.fundraisingEventId}`);
    }
    doc.moveDown();

    doc.fontSize(12).font("Helvetica-Bold").text("Event Details");
    doc.fontSize(10).font("Helvetica");
    doc.text(`Location: ${formData.masjidPlace || "N/A"}`);
    doc.text(`Address: ${formData.address || "N/A"}`);
    doc.text(`Contact: ${formData.contactPhone || "N/A"}`);
    doc.text(`Purpose: ${formData.purpose || "N/A"}`);
    doc.moveDown();

    doc.fontSize(12).font("Helvetica-Bold").text("Cash Breakdown");
    doc.fontSize(10).font("Helvetica");
    const bills = formData.bills || {};
    doc.text(`$1 bills: ${bills.ones || 0} = $${(parseInt(bills.ones || "0") * 1).toFixed(2)}`);
    doc.text(`$5 bills: ${bills.fives || 0} = $${(parseInt(bills.fives || "0") * 5).toFixed(2)}`);
    doc.text(`$10 bills: ${bills.tens || 0} = $${(parseInt(bills.tens || "0") * 10).toFixed(2)}`);
    doc.text(`$20 bills: ${bills.twenties || 0} = $${(parseInt(bills.twenties || "0") * 20).toFixed(2)}`);
    doc.text(`$50 bills: ${bills.fifties || 0} = $${(parseInt(bills.fifties || "0") * 50).toFixed(2)}`);
    doc.text(`$100 bills: ${bills.hundreds || 0} = $${(parseInt(bills.hundreds || "0") * 100).toFixed(2)}`);
    doc.font("Helvetica-Bold").text(`Total Cash: $${(formData.totalCash || 0).toFixed(2)}`);
    doc.moveDown();

    doc.fontSize(12).font("Helvetica-Bold").text("Other Collections");
    doc.fontSize(10).font("Helvetica");
    doc.text(`Checks: ${formData.checks?.count || 0} checks = $${parseFloat(formData.checks?.total || "0").toFixed(2)}`);
    doc.text(`Square: ${formData.square?.count || 0} transactions = $${parseFloat(formData.square?.total || "0").toFixed(2)}`);
    doc.text(`Zelle: ${formData.zelle?.count || 0} transactions = $${parseFloat(formData.zelle?.total || "0").toFixed(2)}`);
    doc.text(`Online Donations: $${parseFloat(formData.online || "0").toFixed(2)}`);
    doc.text(`Credit Card Pledges Charged: $${parseFloat(formData.pledges?.charged || "0").toFixed(2)}`);
    doc.moveDown();

    doc.font("Helvetica-Bold").text(`TOTAL FUNDRAISE: $${(formData.fundraiseTotal || 0).toFixed(2)}`);
    doc.moveDown();

    if (formData.uncollectedPledges || formData.uncollectedPromises) {
      doc.fontSize(12).font("Helvetica-Bold").text("Uncollected");
      doc.fontSize(10).font("Helvetica");
      if (formData.uncollectedPledges) {
        doc.text(`Uncollected Pledges: $${parseFloat(formData.uncollectedPledges).toFixed(2)}`);
      }
      if (formData.uncollectedPromises) {
        doc.text(`Uncollected Promises: $${parseFloat(formData.uncollectedPromises).toFixed(2)}`);
      }
      doc.moveDown();
    }

    doc.fontSize(12).font("Helvetica-Bold").text("Signatures");
    doc.fontSize(10).font("Helvetica");
    doc.text(`Counter 1: ${formData.counter1?.name || "N/A"}`);
    doc.text(`Counter 2: ${formData.counter2?.name || "N/A"}`);
    doc.moveDown();

    doc.fontSize(8).text(`Generated on: ${new Date().toLocaleString()}`, { align: "center" });

    doc.end();
  });
}

export async function sendCashCountEmail(
  cashCount: CashCount,
  employeeName: string,
  pdfBuffer: Buffer
): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = parseInt(process.env.SMTP_PORT || "587");
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const fromEmail = process.env.SMTP_FROM || smtpUser;

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.log("SMTP not configured. Skipping email send.");
    console.log("Cash Count PDF would be sent to:", HR_EMAIL);
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const formData = cashCount.formData as CashCountFormData;
  const date = new Date(cashCount.date).toLocaleDateString();

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: HR_EMAIL,
      subject: `Cash Count Submission - ${formData.masjidPlace || "Unknown Location"} - ${date}`,
      html: `
        <h2>New Cash Count Submission</h2>
        <p><strong>Submitted by:</strong> ${employeeName}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Location:</strong> ${formData.masjidPlace || "N/A"}</p>
        <p><strong>Purpose:</strong> ${formData.purpose || "N/A"}</p>
        <p><strong>Total Cash:</strong> $${(formData.totalCash || 0).toFixed(2)}</p>
        <p><strong>Total Fundraise:</strong> $${(formData.fundraiseTotal || 0).toFixed(2)}</p>
        <p>Please find the detailed PDF report attached.</p>
        <hr>
        <p><small>This is an automated email from PurehandsTracker</small></p>
      `,
      attachments: [
        {
          filename: `CashCount_${date.replace(/\//g, "-")}_${formData.masjidPlace?.replace(/\s+/g, "_") || "Report"}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });

    console.log("Cash Count email sent successfully to:", HR_EMAIL);
    return true;
  } catch (error) {
    console.error("Failed to send cash count email:", error);
    return false;
  }
}
