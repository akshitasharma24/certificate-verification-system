import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  LinearProgress,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Avatar,
  Badge,
  Chip,
  useTheme,
  styled,
  alpha
} from '@mui/material';
import { 
  Upload as UploadIcon, 
  Delete as DeleteIcon,
  Close as CloseIcon,
  Dashboard,
  People,
  Description,
  ExitToApp,
  Add,
  Edit,
  Visibility,
  PictureAsPdf,
  Search,
  FilterList,
  NotificationsNone,
  Settings,
  AccountCircle
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';

const StyledCard = styled(Paper)(({ theme }) => ({
  background: 'white',
  border: '1px solid #e2e8f0',
  borderRadius: 3,
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
  },
}));

// Enhanced Stat Card Component
const StatCard = styled(motion.div)(({ theme, bgcolor, gradient }) => ({
  background: gradient || bgcolor,
  borderRadius: 3,
  padding: theme.spacing(4),
  textAlign: 'center',
  position: 'relative',
  overflow: 'hidden',
  minHeight: 160,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-4px) scale(1.02)',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
  },
  '&::before': {
    content: 'none',
  },
}));

const AdminDashboard = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [loading, setLoading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [users, setUsers] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isAdminInfo, setIsAdminInfo] = useState(null);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
    // If switching to users tab, fetch users
    if (newValue === 2) {
      fetchUsers();
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setUploadStatus('');
    setUploadError('');
  };

  // Upload Excel file
  const uploadFile = async (e) => {
    e.preventDefault();
    if (!file) {
      setUploadError('Please select an Excel file');
      return;
    }

    setLoading(true);
    setUploadStatus('');
    setUploadError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        throw new Error('No admin token found');
      }

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
      };

      const { data } = await axios.post(
        'http://localhost:5000/api/certificates/upload',
        formData,
        config
      );

      setUploadStatus(`${data.count} certificates uploaded successfully!`);
      setUploadError('');
      setFile(null);
      
      // Reset file input
      document.getElementById('file-input').value = '';
      
      // Refresh certificates list
      fetchCertificates();
    } catch (err) {
      let errorMessage = err.response?.data?.message || err.message || 'Upload failed';
      
      // Include validation errors if they exist
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        errorMessage += ':\n' + err.response.data.errors.join('\n');
      }
      
      setUploadError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch certificates
  const fetchCertificates = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        window.location.href = '/admin/login';
        return;
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        },
      };

      const { data } = await axios.get('http://localhost:5000/api/certificates', config);
      setCertificates(data.data || []);
    } catch (err) {
      console.error('Error fetching certificates:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
      }
    }
  };

  // Fetch admin profile
  const fetchAdminProfile = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        window.location.href = '/admin/login';
        return;
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        },
      };

      const { data } = await axios.get('http://localhost:5000/api/auth/profile', config);
      setIsAdminInfo(data.admin);
    } catch (err) {
      console.error('Error fetching admin profile:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
      }
    }
  };

  // Delete certificate
  const deleteCertificate = async () => {
    if (!confirmDelete.id) return;

    setDeleteLoading(true);

    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        throw new Error('No admin token found');
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        },
      };

      await axios.delete(
        `http://localhost:5000/api/certificates/${confirmDelete.id}`,
        config
      );

      // Close dialog and refresh list
      setConfirmDelete({ open: false, id: null });
      fetchCertificates();
    } catch (err) {
      console.error('Error deleting certificate:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/';
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        window.location.href = '/admin/login';
        return;
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        },
      };

      const { data } = await axios.get('http://localhost:5000/api/users', config);
      setUsers(data.users || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
      }
    }
  };

  // Load certificates, users and admin profile on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      window.location.href = '/admin/login';
      return;
    }
    fetchCertificates();
    fetchUsers();
    fetchAdminProfile();
  }, []);

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
  };

  // Calculate statistics
  const totalCertificates = certificates.length;
  const verifiedRecords = certificates.length; // All certificates are verified
  const uniqueDomains = new Set(certificates.map(cert => cert.internshipDomain)).size;

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 1
      }}>
        {[...Array(15)].map((_, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: `${Math.random() * 150 + 50}px`,
              height: `${Math.random() * 150 + 50}px`,
              background: `radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%)`,
              borderRadius: '50%',
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `float ${Math.random() * 30 + 20}s infinite linear`,
              opacity: Math.random() * 0.3 + 0.1
            }}
          />
        ))}
      </Box>

      <Container maxWidth="xl" sx={{ py: 4, position: 'relative', zIndex: 2 }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 4,
            background: 'white',
            borderRadius: 3,
            p: 4,
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ 
                background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                width: 60,
                height: 60
              }}>
                <Dashboard sx={{ fontSize: 32 }} />
              </Avatar>
              <Box>
                <Typography variant="h3" component="h1" sx={{ color: '#1e293b', fontWeight: 800 }}>
                  Admin Dashboard
                </Typography>
                {isAdminInfo && (
                  <Typography variant="h6" sx={{ color: '#64748b', fontWeight: 500 }}>
                    Welcome back, {isAdminInfo.name}
                  </Typography>
                )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip
                icon={<People />}
                label={`${certificates.length} Certificates`}
                variant="outlined"
                color="primary"
                sx={{ 
                  borderRadius: 2,
                  color: '#3b82f6',
                  borderColor: '#93c5fd'
                }}
              />
            </Box>
          </Box>
        </motion.div>

        {/* Enhanced Stats Cards - Horizontal Beautiful Layout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { 
              xs: '1fr', 
              sm: 'repeat(2, 1fr)', 
              md: 'repeat(3, 1fr)' 
            }, 
            gap: 3, 
            mb: 4 
          }}>
            {/* Total Certificates Card */}
            <StatCard
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              gradient="linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)"
            >
              <Avatar sx={{ 
                width: 60, 
                height: 60, 
                mb: 2,
                background: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)'
              }}>
                <Description sx={{ fontSize: 30, color: 'white' }} />
              </Avatar>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800, 
                  color: 'white',
                  mb: 1,
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                }}
              >
                {totalCertificates}
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                Total Certificates
              </Typography>
            </StatCard>



            {/* Verified Records Card */}
            <StatCard
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              gradient="linear-gradient(135deg, #10b981 0%, #34d399 100%)"
            >
              <Avatar sx={{ 
                width: 60, 
                height: 60, 
                mb: 2,
                background: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)'
              }}>
                <Search sx={{ fontSize: 30, color: 'white' }} />
              </Avatar>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800, 
                  color: 'white',
                  mb: 1,
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                }}
              >
                {verifiedRecords}
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                Verified Records
              </Typography>
            </StatCard>

            {/* Domains Card */}
            <StatCard
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              gradient="linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)"
            >
              <Avatar sx={{ 
                width: 60, 
                height: 60, 
                mb: 2,
                background: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)'
              }}>
                <FilterList sx={{ fontSize: 30, color: 'white' }} />
              </Avatar>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800, 
                  color: 'white',
                  mb: 1,
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                }}
              >
                {uniqueDomains}
              </Typography>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                Unique Domains
              </Typography>
            </StatCard>
          </Box>
        </motion.div>

        {/* Add Users Tab to the dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <AppBar position="static" color="default" sx={{ mb: 3, borderRadius: 2, background: 'white', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)' }}>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange}
              indicatorColor="primary"
              textColor="primary"
              variant="fullWidth"
              sx={{ 
                background: 'white',
                borderRadius: 2,
                border: '1px solid #e2e8f0'
              }}
            >
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <UploadIcon />
                    <span>Upload Certificates</span>
                  </Box>
                } 
              />
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Description />
                    <span>Manage Certificates</span>
                  </Box>
                } 
              />
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <People />
                    <span>Manage Users</span>
                  </Box>
                } 
              />
            </Tabs>
          </AppBar>
        </motion.div>
                    
        {/* Users Tab Content */}
        {activeTab === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <StyledCard sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ color: '#1e293b', fontWeight: 700 }}>
                  Manage Users
                </Typography>
                <Chip
                  label={`${users.length} users`}
                  color="primary"
                  variant="outlined"
                  sx={{ 
                    borderRadius: 2,
                    color: '#3b82f6',
                    borderColor: '#93c5fd'
                  }}
                />
              </Box>
                          
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: 'rgba(59, 130, 246, 0.05)' }}>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Certificates Accessed</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Join Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.length > 0 ? (
                      users.map((user) => (
                        <TableRow 
                          key={user._id}
                          sx={{ 
                            '&:nth-of-type(odd)': { 
                              background: 'rgba(241, 245, 249, 0.5)' 
                            },
                            '&:hover': {
                              background: 'rgba(59, 130, 246, 0.05)'
                            }
                          }}
                        >
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {user.name}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {user.email}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={user.certificatesAccessed?.length || 0}
                              size="small"
                              sx={{ 
                                borderRadius: 2,
                                background: 'rgba(59, 130, 246, 0.1)',
                                color: '#3b82f6',
                                fontWeight: 600
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {formatDate(user.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          <Box sx={{ py: 4, textAlign: 'center' }}>
                            <People sx={{ fontSize: 60, color: '#cbd5e1', mb: 2 }} />
                            <Typography variant="h6" color="textSecondary" sx={{ color: '#64748b' }}>
                              No users found
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ color: '#94a3b8' }}>
                              Users will appear here after registration.
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </StyledCard>
          </motion.div>
        )}
                    
        

        {/* Upload Tab */}
        {activeTab === 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <StyledCard sx={{ p: 4, mb: 4 }}>
              <Typography variant="h5" gutterBottom sx={{ color: '#1e293b', mb: 3, fontWeight: 700 }}>
                Upload Certificate Data
              </Typography>
              
              <Box component="form" onSubmit={uploadFile}>
                <input
                  accept=".xlsx,.xls"
                  id="file-input"
                  type="file"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                
                <label htmlFor="file-input">
                  <Button
                    variant="contained"
                    component="span"
                    startIcon={<UploadIcon />}
                    fullWidth
                    sx={{ 
                      mb: 2, 
                      py: 2,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                      '&:hover': {
                        boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
                      }
                    }}
                  >
                    Select Excel File
                  </Button>
                </label>
                
                {file && (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2, 
                    p: 2, 
                    background: 'rgba(102, 126, 234, 0.1)', 
                    borderRadius: 2, 
                    mb: 2 
                  }}>
                    <Description sx={{ color: '#667eea' }} />
                    <Typography variant="body1" sx={{ color: '#666' }}>
                      Selected: {file.name}
                    </Typography>
                  </Box>
                )}
                
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={!file || loading}
                  fullWidth
                  size="large"
                  sx={{ 
                    py: 2, 
                    fontSize: '1.1rem',
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                    '&:hover': {
                      boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
                    }
                  }}
                >
                  {loading ? 'Uploading...' : 'Upload Certificates'}
                </Button>
                
                {loading && (
                  <Box sx={{ mt: 2 }}>
                    <LinearProgress 
                      sx={{ 
                        borderRadius: 2,
                        '& .MuiLinearProgress-bar': {
                          background: 'linear-gradient(90deg, #4facfe 0%, #00f2fe 100%)'
                        }
                      }} 
                    />
                  </Box>
                )}
                
                {uploadStatus && (
                  <Alert severity="success" sx={{ mt: 2, borderRadius: 2 }}>
                    {uploadStatus}
                  </Alert>
                )}
                
                {uploadError && (
                  <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '0.875rem' }}>
                      {uploadError}
                    </pre>
                  </Alert>
                )}
              </Box>

              <Box sx={{ mt: 4 }}>
                <Box sx={{ 
                  background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                  p: 3, 
                  borderRadius: 2,
                  mb: 2
                }}>
                  <Typography variant="h5" gutterBottom sx={{ color: 'white', fontWeight: 700, textAlign: 'center' }}>
                    📋 Excel File Instructions
                  </Typography>
                </Box>
                              
                <Box sx={{ 
                  background: 'white', 
                  p: 4, 
                  borderRadius: 2,
                  border: '2px solid #93c5fd',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                }}>
                  <Typography variant="h6" gutterBottom sx={{ color: '#1e293b', mb: 3, fontWeight: 700 }}>
                    Required File Format:
                  </Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#64748b', mb: 1 }}>
                      📁 File Type:
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#1e293b', ml: 2 }}>
                      • Must be in .xlsx or .xls format
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#64748b', mb: 1 }}>
                      📊 Required Columns:
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#1e293b', ml: 2 }}>
                      • certificateId<br/>
                      • studentName<br/>
                      • Domain<br/>
                      • startDate<br/>
                      • endDate<br/>
                      
                      Note: All fields must be in capital and small letter exact same as given required columns.
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#64748b', mb: 1 }}>
                      📅 Date Format:
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#1e293b', ml: 2 }}>
                      • Use DD-MM-YYYY format (e.g., 15-01-2023)<br/>
                      • Example: 01-01-2024 for January 1st, 2024
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#64748b', mb: 1 }}>
                      ⚠️ Important Rules:
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#1e293b', ml: 2 }}>
                      • No duplicate certificate IDs allowed<br/>
                      • All fields are required<br/>
                      • Headers must match exactly or use alternative names
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </StyledCard>
          </motion.div>
        )}

        {/* Manage Certificates Tab */}
        {activeTab === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <StyledCard sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ color: '#1e293b', fontWeight: 700 }}>
                  Manage Certificates ({certificates.length})
                </Typography>
                <Chip
                  label={`${certificates.length} records`}
                  color="primary"
                  variant="outlined"
                  sx={{ 
                    borderRadius: 2,
                    color: '#3b82f6',
                    borderColor: '#93c5fd'
                  }}
                />
              </Box>
              
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: 'rgba(59, 130, 246, 0.05)' }}>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Certificate ID</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Student Name</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Domain</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Start Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>End Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {certificates.length > 0 ? (
                      certificates.map((cert) => (
                        <TableRow 
                          key={cert._id}
                          sx={{ 
                            '&:nth-of-type(odd)': { 
                              background: 'rgba(241, 245, 249, 0.5)' 
                            },
                            '&:hover': {
                              background: 'rgba(59, 130, 246, 0.05)'
                            }
                          }}
                        >
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {cert.certificateId}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {cert.studentName}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={cert.internshipDomain}
                              size="small"
                              sx={{ 
                                borderRadius: 2,
                                background: 'rgba(139, 92, 246, 0.1)',
                                color: '#8b5cf6',
                                fontWeight: 600
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {formatDate(cert.startDate)}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {formatDate(cert.endDate)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label="Verified"
                              color="success"
                              size="small"
                              variant="filled"
                              sx={{ 
                                borderRadius: 2,
                                fontWeight: 600,
                                minWidth: 80,
                                background: 'rgba(16, 185, 129, 0.1)',
                                color: '#065f46'
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton 
                              color="error" 
                              size="small"
                              onClick={() => {
                                if (cert && cert.certificateId) {
                                  setConfirmDelete({ open: true, id: cert.certificateId });
                                }
                              }}
                              sx={{ 
                                background: 'rgba(239, 68, 68, 0.1)',
                                '&:hover': {
                                  background: 'rgba(239, 68, 68, 0.2)'
                                }
                              }}
                              title="Delete Certificate"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          <Box sx={{ py: 4, textAlign: 'center' }}>
                            <Description sx={{ fontSize: 60, color: '#cbd5e1', mb: 2 }} />
                            <Typography variant="h6" color="textSecondary" sx={{ color: '#64748b' }}>
                              No certificates found
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ color: '#94a3b8' }}>
                              Upload some certificates using the Upload tab.
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </StyledCard>
          </motion.div>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={confirmDelete.open}
          onClose={() => setConfirmDelete({ open: false, id: null })}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
            color: 'white',
            fontWeight: 600
          }}>
            Confirm Deletion
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mt: 2 }}>
              Are you sure you want to delete certificate ID: <strong>{confirmDelete.id}</strong>? 
              This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button 
              onClick={() => setConfirmDelete({ open: false, id: null })} 
              startIcon={<CloseIcon />}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={deleteCertificate} 
              color="error" 
              variant="contained"
              disabled={deleteLoading}
              sx={{ 
                borderRadius: 2,
                background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(239, 68, 68, 0.4)',
                }
              }}
            >
              {deleteLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default AdminDashboard;