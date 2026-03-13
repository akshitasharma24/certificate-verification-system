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
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  borderRadius: 16,
  boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 48px rgba(0,0,0,0.15)',
  },
}));

// Enhanced Stat Card Component
const StatCard = styled(motion.div)(({ theme, bgcolor, gradient }) => ({
  background: gradient || bgcolor,
  borderRadius: 20,
  padding: theme.spacing(3),
  textAlign: 'center',
  position: 'relative',
  overflow: 'hidden',
  minHeight: 160,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    boxShadow: '0 15px 45px rgba(0,0,0,0.25)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    background: 'rgba(255,255,255,0.3)',
  },
}));

const UserDashboard = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [certificates, setCertificates] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // Check if user is logged in
  const userToken = localStorage.getItem('userToken');
  const userData = localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')) : null;

  // State for user menu
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    window.location.href = '/'; // Redirect to home page
  };

  const handleDeleteAccount = async () => {
    try {
      const config = {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      };
      
      const { data } = await axios.delete('http://localhost:5000/api/users/delete-account', config);
      
      if (data.success) {
        // Clear user data and redirect to login
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
        alert('Your account has been deleted successfully.');
        window.location.href = '/'; // Redirect to home page
      }
    } catch (err) {
      console.error('Error deleting account:', err);
      setError(err.response?.data?.message || 'Failed to delete account');
    }
  };

  const openConfirmDelete = () => {
    setConfirmDeleteOpen(true);
  };

  const closeConfirmDelete = () => {
    setConfirmDeleteOpen(false);
  };

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      if (!userToken) {
        throw new Error('No user token found');
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${userToken}`
        },
      };

      const { data } = await axios.get('http://localhost:5000/api/users/profile', config);
      setUserProfile(data.user);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch user profile');
      if (err.response?.status === 401) {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
        window.location.href = '/user/login';
      }
    }
  };

  // Fetch user certificates
  const fetchUserCertificates = async () => {
    try {
      if (!userToken) {
        throw new Error('No user token found');
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${userToken}`
        },
      };

      const { data } = await axios.get('http://localhost:5000/api/users/my-certificates', config);
      setCertificates(data.certificates || []);
    } catch (err) {
      console.error('Error fetching certificates:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch certificates');
      if (err.response?.status === 401) {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
        window.location.href = '/user/login';
      }
    }
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Load user profile and certificates on mount
  useEffect(() => {
    const loadUserData = async () => {
      try {
        if (!userToken) {
          window.location.href = '/user/login';
          return;
        }

        await Promise.all([
          fetchUserProfile(),
          fetchUserCertificates()
        ]);
      } catch (err) {
        console.error('Error loading user data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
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

  // If not logged in, redirect to login
  if (!userToken) {
    window.location.href = '/user/login';
    return null;
  }

  if (loading) {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
      }}>
        <Box sx={{ width: '100%', maxWidth: 400, px: 3 }}>
          <LinearProgress 
            color="inherit" 
            sx={{ 
              height: 4, 
              borderRadius: 2,
              mb: 2,
              '& .MuiLinearProgress-bar': {
                background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #93c5fd)'
              }
            }} 
          />
          <Typography 
            variant="h6" 
            align="center" 
            sx={{ 
              color: '#1e293b', 
              fontWeight: 'bold'
            }}
          >
            Loading Dashboard...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      

      <Container maxWidth="xl" sx={{ py: 4, position: 'relative', zIndex: 2 }}>
        {/* Header with user info and logout */}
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
            p: 3,
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ 
                background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                width: 60,
                height: 60
              }}>
                <AccountCircle sx={{ fontSize: 32, color: 'white' }} />
              </Avatar>
              <Box>
                <Typography variant="h3" component="h1" sx={{ color: '#1e293b', fontWeight: 700 }}>
                  User Dashboard
                </Typography>
                {userProfile && (
                  <Typography variant="h6" sx={{ color: '#64748b', fontWeight: 500 }}>
                    Welcome back, {userProfile.name}
                  </Typography>
                )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip
                icon={<Description />}
                label={`${totalCertificates} Certificates`}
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

        {/* Stats Cards */}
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
              md: 'repeat(2, 1fr)' 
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
                background: 'rgba(255, 255, 255, 0.2)'
              }}>
                <Description sx={{ fontSize: 30, color: 'white' }} />
              </Avatar>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800, 
                  color: 'white',
                  mb: 1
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
                My Certificates
              </Typography>
            </StatCard>

            {/* Verified Records Card */}
            <StatCard
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              gradient="linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)"
            >
              <Avatar sx={{ 
                width: 60, 
                height: 60, 
                mb: 2,
                background: 'rgba(255, 255, 255, 0.2)'
              }}>
                <Search sx={{ fontSize: 30, color: 'white' }} />
              </Avatar>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 800, 
                  color: 'white',
                  mb: 1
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
                Verified Records
              </Typography>
            </StatCard>
          </Box>
        </motion.div>

        {/* Dashboard Tabs */}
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
                    <Description />
                    <span>My Certificates</span>
                  </Box>
                } 
              />
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccountCircle />
                    <span>My Profile</span>
                  </Box>
                } 
              />
            </Tabs>
          </AppBar>
        </motion.div>

        {/* My Certificates Tab */}
        {activeTab === 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <StyledCard sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ color: '#1e293b', fontWeight: 600 }}>
                  My Certificates
                </Typography>
                <Chip
                  label={`${certificates.length} certificates`}
                  color="primary"
                  variant="outlined"
                  sx={{ borderRadius: 2, color: '#3b82f6', borderColor: '#93c5fd' }}
                />
              </Box>
                                         
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>Certificate ID</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>Domain</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>Start Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>End Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {certificates.length > 0 ? (
                      certificates.map((cert) => (
                        <TableRow 
                          key={cert._id}
                          sx={{ 
                            '&:nth-of-type(odd)': { 
                              background: 'rgba(255, 255, 255, 0.8)' 
                            },
                            '&:hover': {
                              background: 'rgba(59, 130, 246, 0.05)'
                            }
                          }}
                        >
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 500, color: '#1a237e' }}>
                              {cert.certificateId}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {cert.internshipDomain}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(cert.startDate)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(cert.endDate)}
                            </Typography>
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
                                minWidth: 80
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                              <IconButton 
                                color="primary" 
                                size="small"
                                onClick={() => {
                                  if (cert && cert.certificateId) {
                                    window.open(`/certificate/${cert.certificateId}`, '_blank');
                                  }
                                }}
                                sx={{ 
                                  background: 'rgba(102, 126, 234, 0.1)',
                                  '&:hover': {
                                    background: 'rgba(102, 126, 234, 0.2)'
                                  }
                                }}
                                title="View Certificate"
                              >
                                <Visibility />
                              </IconButton>
                              <IconButton 
                                color="primary" 
                                size="small"
                                onClick={() => {
                                  if (cert && cert.certificateId) {
                                    // Download certificate as PDF
                                    window.open(`/certificate/${cert.certificateId}`, '_blank');
                                  }
                                }}
                                sx={{ 
                                  background: 'rgba(33, 150, 243, 0.1)',
                                  '&:hover': {
                                    background: 'rgba(33, 150, 243, 0.2)'
                                  }
                                }}
                                title="Download Certificate"
                              >
                                <PictureAsPdf />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Box sx={{ py: 4, textAlign: 'center' }}>
                            <Description sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
                            <Typography variant="h6" color="textSecondary">
                              No certificates found
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              You don't have any certificates yet. Verify a certificate to get started.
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

        {/* My Profile Tab */}
        {activeTab === 1 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <StyledCard sx={{ p: 4 }}>
              <Typography variant="h5" gutterBottom sx={{ color: '#1e293b', mb: 3, fontWeight: 600 }}>
                My Profile
              </Typography>
                          
              {userProfile ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Avatar sx={{ 
                      width: 120, 
                      height: 120,
                      margin: '0 auto 16px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                      border: '4px solid #e2e8f0'
                    }}>
                      <AccountCircle sx={{ fontSize: 60, color: 'white' }} />
                    </Avatar>
                    <Typography variant="h4" sx={{ color: '#1e293b', fontWeight: 700, mb: 1 }}>
                      {userProfile.name}
                    </Typography>
                    <Typography variant="h6" color="textSecondary" sx={{ color: '#64748b', mb: 2 }}>
                      {userProfile.email}
                    </Typography>
                    <Chip
                      label={`Member since ${userProfile.createdAt ? formatDate(userProfile.createdAt) : 'N/A'}`}
                      variant="outlined"
                      sx={{ 
                        borderRadius: 2,
                        color: '#3b82f6',
                        borderColor: '#93c5fd',
                        fontWeight: 500
                      }}
                    />
                  </Box>
                              
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3 }}>
                    <Box sx={{ 
                      p: 3, 
                      background: 'rgba(59, 130, 246, 0.05)',
                      borderRadius: 2,
                      border: '1px solid #e2e8f0'
                    }}>
                      <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ color: '#3b82f6', fontWeight: 600 }}>
                        Personal Information
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Name
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {userProfile.name}
                        </Typography>
                      </Box>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Email
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {userProfile.email}
                        </Typography>
                      </Box>
                    </Box>
                                
                    <Box sx={{ 
                      p: 3, 
                      background: 'rgba(139, 92, 246, 0.05)',
                      borderRadius: 2,
                      border: '1px solid #e2e8f0'
                    }}>
                      <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ color: '#8b5cf6', fontWeight: 600 }}>
                        Activity Statistics
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Member Since
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {userProfile.createdAt ? formatDate(userProfile.createdAt) : 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Certificates Accessed
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {userProfile.certificatesAccessed?.length || 0}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                              
                  <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button 
                      variant="contained" 
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={openConfirmDelete}
                      sx={{ 
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                        boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                        '&:hover': {
                          boxShadow: '0 6px 20px rgba(239, 68, 68, 0.4)',
                        }
                      }}
                    >
                      Delete Account
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Alert severity="info">Loading profile information...</Alert>
              )}
            </StyledCard>
          </motion.div>
        )}

        {/* Confirmation Dialog for Account Deletion */}
        <Dialog
          open={confirmDeleteOpen}
          onClose={closeConfirmDelete}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
            color: 'white',
            fontWeight: 600
          }}>
            Confirm Account Deletion
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mt: 2 }}>
              Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button 
              onClick={closeConfirmDelete} 
              startIcon={<CloseIcon />}
              variant="outlined"
              sx={{ borderRadius: 2, color: '#ef4444', borderColor: '#ef4444' }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleDeleteAccount} 
              color="error" 
              variant="contained"
              startIcon={<DeleteIcon />}
              sx={{ 
                borderRadius: 2,
                background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(239, 68, 68, 0.4)',
                }
              }}
            >
              Delete Account
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default UserDashboard;