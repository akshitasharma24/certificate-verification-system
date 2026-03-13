const Certificate = require('../models/Certificate');
const Admin = require('../models/Admin');
const { parseExcelFile, validateCertificateData } = require('../utils/excelUpload');
const fs = require('fs');
const path = require('path');

// @desc    Upload certificates from Excel file
// @route   POST /api/certificates/upload
// @access  Private (Admin only)
const uploadCertificates = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Parse Excel file
    const filePath = req.file.path;
    let excelData;
    
    try {
      excelData = parseExcelFile(filePath);
    } catch (parseError) {
      // Clean up the uploaded file if parsing fails
      fs.unlinkSync(filePath);
      return res.status(400).json({
        success: false,
        message: parseError.message
      });
    }

    // Validate the data format
    const validationErrors = validateCertificateData(excelData);
    if (validationErrors.length > 0) {
      // Clean up the uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({
        success: false,
        message: 'Validation errors found',
        errors: validationErrors
      });
    }

    // Check for duplicate certificate IDs in the uploaded data
    const certificateIds = excelData.map(item => item.certificateId);
    const uniqueIds = [...new Set(certificateIds)];
    
    if (certificateIds.length !== uniqueIds.length) {
      // Clean up the uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({
        success: false,
        message: 'Duplicate certificate IDs found in the uploaded file'
      });
    }

    // Check for duplicate certificate IDs in the database
    const existingCertificates = await Certificate.find({
      certificateId: { $in: certificateIds }
    });

    if (existingCertificates.length > 0) {
      // Clean up the uploaded file
      fs.unlinkSync(filePath);
      const existingIds = existingCertificates.map(cert => cert.certificateId);
      return res.status(400).json({
        success: false,
        message: 'Some certificate IDs already exist in the database',
        existingIds
      });
    }

    // Prepare data for insertion - convert date strings to Date objects
    // Support multiple column name formats and proper DD-MM-YYYY parsing
    const certificatesToInsert = excelData.map(item => {
      // Find the correct field names based on what's available in the Excel file
      // More comprehensive field name matching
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
        if (item.hasOwnProperty(key) && item[key]) {
          certificateId = item[key];
          break;
        }
      }
      for (const key of possibleStudentNameKeys) {
        if (item.hasOwnProperty(key) && item[key]) {
          studentName = item[key];
          break;
        }
      }
      for (const key of possibleDomainKeys) {
        if (item.hasOwnProperty(key) && item[key]) {
          internshipDomain = item[key];
          break;
        }
      }
      for (const key of possibleStartKeys) {
        if (item.hasOwnProperty(key) && item[key]) {
          startDate = item[key];
          break;
        }
      }
      for (const key of possibleEndKeys) {
        if (item.hasOwnProperty(key) && item[key]) {
          endDate = item[key];
          break;
        }
      }
      
      // Helper function to convert Excel date numbers and parse DD-MM-YYYY dates
      const parseDate = (dateStr) => {
        // Helper function to convert Excel serial dates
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
        
        // First convert the date if needed
        const convertedDate = convertExcelDate(dateStr);
        
        if (!convertedDate) return new Date();
        
        if (typeof convertedDate === 'string') {
          // Check if it's in DD-MM-YYYY format
          const dateRegex = /^\d{1,2}-\d{1,2}-\d{4}$/;
          if (dateRegex.test(convertedDate)) {
            // Split by dash
            const parts = convertedDate.split('-');
            if (parts.length === 3) {
              // Assuming format is DD-MM-YYYY, rearrange to proper Date format
              const day = parseInt(parts[0], 10);
              const month = parseInt(parts[1], 10);
              const year = parseInt(parts[2], 10);
              
              // Validate the date parts to make sure they're reasonable
              if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2100) {
                // Create new Date as (year, month-1, day) - month is 0-indexed
                return new Date(year, month - 1, day);
              }
            }
          }
        }
        // If not in expected format, let JS handle it normally
        return new Date(convertedDate);
      };
      
      return {
        certificateId: certificateId,
        studentName: studentName,
        internshipDomain: internshipDomain,
        startDate: parseDate(startDate),
        endDate: parseDate(endDate)
      };
    });

    // Insert certificates into database
    const insertedCertificates = await Certificate.insertMany(certificatesToInsert);

    // Clean up the uploaded file after successful processing
    fs.unlinkSync(filePath);

    res.status(201).json({
      success: true,
      message: `${insertedCertificates.length} certificates uploaded successfully`,
      count: insertedCertificates.length
    });
  } catch (error) {
    // Clean up the uploaded file in case of error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all certificates
// @route   GET /api/certificates
// @access  Private (Admin only)
const getCertificates = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const certificates = await Certificate.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Certificate.countDocuments();

    res.status(200).json({
      success: true,
      count: certificates.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: certificates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get certificate by ID
// @route   GET /api/certificates/:id
// @access  Public
const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.id });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete certificate
// @route   DELETE /api/certificates/:id
// @access  Private (Admin only)
const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOneAndDelete({ 
      certificateId: req.params.id 
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Certificate deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Search certificates by certificateId
// @route   GET /api/certificates/search/:id
// @access  Public
const searchCertificate = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Look for exact match with the certificateId
    const certificate = await Certificate.findOne({ certificateId: id });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get certificate by ID with user access tracking
// @route   GET /api/certificates/user/:id
// @access  Private (User)
const getUserCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.id });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    // Record certificate access for the user
    if (req.user) {
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user.id, {
        $addToSet: { certificatesAccessed: req.params.id }
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  uploadCertificates,
  getCertificates,
  getCertificateById,
  getUserCertificateById,
  deleteCertificate,
  searchCertificate
};