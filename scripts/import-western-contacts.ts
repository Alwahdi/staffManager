import XLSX from 'xlsx';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

interface ExcelRow {
  Name: string;
  Address?: string;
  Phone?: string | number;
  "Residence City"?: string;
  "Residence State"?: string;
  "Date of Last Donation"?: number;
  "Total of All Donations"?: number;
}

function excelDateToJSDate(excelDate: number): Date | null {
  if (!excelDate) return null;
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const excelEpoch = new Date(1899, 11, 30);
  return new Date(excelEpoch.getTime() + excelDate * millisecondsPerDay);
}

async function importContacts() {
  const workbook = XLSX.readFile('attached_assets/Western_Region_1767253611053.xlsx');
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data: ExcelRow[] = XLSX.utils.sheet_to_json(sheet);

  console.log(`Found ${data.length} records to import`);

  let inserted = 0;
  let skipped = 0;

  for (const row of data) {
    if (!row.Name) {
      skipped++;
      continue;
    }

    const phone = row.Phone ? String(row.Phone) : null;
    const donationAmount = row["Total of All Donations"] || 0;
    const lastDonationDate = row["Date of Last Donation"] 
      ? excelDateToJSDate(row["Date of Last Donation"])
      : null;

    try {
      await pool.query(`
        INSERT INTO masjid_outreach (
          id, name, street1, city, state, phone, 
          donation_amount, region, organization_type, notes, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
      `, [
        uuidv4(),
        row.Name,
        row.Address || null,
        row["Residence City"] || null,
        row["Residence State"] || null,
        phone,
        donationAmount,
        'West',
        'donor',
        lastDonationDate ? `Last donation: ${lastDonationDate.toISOString().split('T')[0]}` : null
      ]);
      inserted++;
    } catch (error) {
      console.error(`Error inserting ${row.Name}:`, error);
      skipped++;
    }
  }

  console.log(`Import complete: ${inserted} inserted, ${skipped} skipped`);
  await pool.end();
}

importContacts().catch(console.error);
