const xlsx = require('xlsx');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'excel-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Accept only Excel files
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel' ||
        path.extname(file.originalname) === '.xlsx' ||
        path.extname(file.originalname) === '.xls') {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files are allowed!'), false);
    }
  }
});

// Function to parse Excel file and extract data
const parseExcelFile = (filePath) => {
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0]; // Get first sheet
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON with more reliable header handling
    const range = xlsx.utils.decode_range(worksheet['!ref']);
    const headers = {};
    const results = [];
    
    // Read headers from first row
    for (let C = range.s.c; C <= range.e.c; C++) {
      const cellAddress = xlsx.utils.encode_cell({ c: C, r: range.s.r });
      const cell = worksheet[cellAddress];
      if (cell && cell.v !== undefined) {
        headers[C] = cell.v.toString().trim();
      }
    }
    
    // Process data rows
    for (let R = range.s.r + 1; R <= range.e.r; R++) {
      const row = {};
      for (let C = range.s.c; C <= range.e.c; C++) {
        const cellAddress = xlsx.utils.encode_cell({ c: C, r: R });
        const cell = worksheet[cellAddress];
        const header = headers[C];
        if (header) {
          row[header] = cell ? cell.v : null;
        }
      }
      if (Object.keys(row).length > 0) {
        results.push(row);
      }
    }
    
    const excelData = results;
    

    
    return excelData;
  } catch (error) {
    throw new Error('Error parsing Excel file: ' + error.message);
  }
};

// Helper function to validate date in DD-MM-YYYY format
const isValidDate = (dateStr) => {
  if (!dateStr) return false;
  
  if (typeof dateStr === 'string') {
    // Check if it's in DD-MM-YYYY format
    const datePattern = /^\d{1,2}-\d{1,2}-\d{4}$/;
    if (!datePattern.test(dateStr)) {
      // Try parsing as standard date string
      const date = new Date(dateStr);
      return !isNaN(date.getTime());
    }
    
    // Parse DD-MM-YYYY format
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);
      
      // Validate ranges
      if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2100) {
        return false;
      }
      
      // Create date and verify it's valid (handles edge cases like Feb 30)
      const date = new Date(year, month - 1, day);
      return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
    }
  }
  
  // If it's already a Date object
  if (dateStr instanceof Date) {
    return !isNaN(dateStr.getTime());
  }
  
  return false;
};

// Function to validate certificate data
const validateCertificateData = (data) => {

  
  const errors = [];
  
  data.forEach((row, index) => {
    // Check for required fields - using the same comprehensive field name matching as in controller
    const possibleCertificateIdKeys = ['certificateId', 'Certificate ID', 'Certificate Id', 'CertificateId', 'certificate id', 'certificate_id'];
    const possibleStudentNameKeys = ['studentName', 'Student Name', 'StudentName', 'student name', 'student_name'];
    const possibleDomainKeys = ['internshipDomain', 'Domain', 'Internship Domain', 'domain', 'internship_domain'];
    const possibleStartKeys = ['startDate', 'Start Date', 'StartDate', 'start date', 'start_date'];
    const possibleEndKeys = ['endDate', 'End Date', 'EndDate', 'end date', 'end_date'];
    
    let certificateId = null;
    let studentName = null;
    let internshipDomain = null;
    let startDate = null;
    let endDate = null;
    
    // Find the correct value for each field
    for (const key of possibleCertificateIdKeys) {
      if (row.hasOwnProperty(key) && row[key]) {
        certificateId = row[key];
        break;
      }
    }
    for (const key of possibleStudentNameKeys) {
      if (row.hasOwnProperty(key) && row[key]) {
        studentName = row[key];
        break;
      }
    }
    for (const key of possibleDomainKeys) {
      if (row.hasOwnProperty(key) && row[key]) {
        internshipDomain = row[key];
        break;
      }
    }
    for (const key of possibleStartKeys) {
      if (row.hasOwnProperty(key) && row[key]) {
        startDate = row[key];
        break;
      }
    }
    for (const key of possibleEndKeys) {
      if (row.hasOwnProperty(key) && row[key]) {
        endDate = row[key];
        break;
      }
    }
    
    if (!certificateId) {
      errors.push(`Row ${index + 2}: Missing certificateId`);
    }
    if (!studentName) {
      errors.push(`Row ${index + 2}: Missing studentName`);
    }
    if (!internshipDomain) {
      errors.push(`Row ${index + 2}: Missing internshipDomain`);
    }
    if (!startDate) {
      errors.push(`Row ${index + 2}: Missing startDate`);
    }
    if (!endDate) {
      errors.push(`Row ${index + 2}: Missing endDate`);
    }
    
    // Helper function to convert Excel date numbers to proper date strings
    const convertExcelDate = (dateValue) => {
      // If it's already a string in DD-MM-YYYY format, return as is
      if (typeof dateValue === 'string' && /^\d{1,2}-\d{1,2}-\d{4}$/.test(dateValue)) {
        return dateValue;
      }
      
      // If it's a number, it might be an Excel serial date
      if (typeof dateValue === 'number' && dateValue > 1) {
        // Excel date calculation: days since 1900/1/1
        const excelDate = new Date((dateValue - 25569) * 86400 * 1000);
        // Format as DD-MM-YYYY
        const day = String(excelDate.getDate()).padStart(2, '0');
        const month = String(excelDate.getMonth() + 1).padStart(2, '0');
        const year = excelDate.getFullYear();
        return day + '-' + month + '-' + year;
      }
      
      // If it's a date object, format it as DD-MM-YYYY
      if (dateValue instanceof Date) {
        const day = String(dateValue.getDate()).padStart(2, '0');
        const month = String(dateValue.getMonth() + 1).padStart(2, '0');
        const year = dateValue.getFullYear();
        return day + '-' + month + '-' + year;
      }
      
      // Return the original value if no conversion applies
      return dateValue;
    };
    
    // Convert dates to proper format before validation
    const convertedStartDate = convertExcelDate(startDate);
    const convertedEndDate = convertExcelDate(endDate);
    
    // Validate date formats - using the converted values
    if (startDate && !isValidDate(convertedStartDate)) {
      errors.push(`Row ${index + 2}: Invalid startDate format (${startDate})`);
    }
    if (endDate && !isValidDate(convertedEndDate)) {
      errors.push(`Row ${index + 2}: Invalid endDate format (${endDate})`);
    }
  });
  
  return errors;
};

module.exports = { upload, parseExcelFile, validateCertificateData };