import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Paper, 
  Alert,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Link as MuiLink,
  Avatar,
  Chip,
  LinearProgress,
  useTheme,
  styled,
  alpha,
  IconButton,
  InputAdornment,
  AppBar,
  Toolbar,
  Menu,
  MenuItem
} from '@mui/material';
import { 
  Link, 
  useNavigate 
} from 'react-router-dom';
import { 
  Verified, 
  Fingerprint, 
  Assignment, 
  CheckCircle, 
  Error, 
  Search, 
  ContentCopy,
  Download,
  Share,
  Login,
  PersonAdd,
  AccountCircle,
  ExitToApp
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';

const StyledCard = styled(Card)(({ theme }) => ({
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

const StyledPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  borderRadius: 16,
  boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
}));

const VerifyCertificate = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [certificateId, setCertificateId] = useState('');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // Check if user is logged in
  const userToken = localStorage.getItem('userToken');
  const userData = localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if user is authenticated
    if (!userToken) {
      setError('Please log in to verify certificates');
      navigate('/user/login');
      return;
    }
    
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    setLoading(true);
    setError('');
    setCertificate(null);
    setSuccessMessage('');

    try {
      // Use user-authenticated endpoint
      const config = {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('userToken')}`
        }
      };
      
      const { data } = await axios.get(
        `http://localhost:5000/api/certificates/user/${certificateId.trim()}`,
        config
      );

      if (data.success) {
        setCertificate(data.data);
        setSuccessMessage('Certificate verified successfully!');
        
        // Record certificate access for the user
        if (userToken) {
          try {
            const accessConfig = {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
              }
            };
            
            await axios.post(
              'http://localhost:5000/api/users/access-certificate',
              { certificateId: certificateId.trim() },
              accessConfig
            );
          } catch (accessErr) {
            console.error('Error recording certificate access:', accessErr);
            // Don't show error to user as this is just for tracking
          }
        }
      } else {
        setError(data.message || 'Certificate not found');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred while verifying the certificate');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>

      {/* Animated background elements */}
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
              background: `radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)`,
              borderRadius: '50%',
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `float ${Math.random() * 30 + 20}s infinite linear`,
              opacity: Math.random() * 0.3 + 0.1
            }}
          />
        ))}
      </Box>

      <Container maxWidth={false} sx={{ py: 0, position: 'relative', zIndex: 2, px: 0 }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ 
            textAlign: 'center', 
            mb: 12, 
            py: 12,
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            borderRadius: 0,
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #ffffff, #ffffff, #ffffff)'
            }
          }}>

                    

                    
            <Typography 
              variant="h1" 
              component="h1" 
              gutterBottom 
              sx={{ 
                fontWeight: 800, 
                color: 'white',
                mb: 2,
                fontSize: { xs: '2.5rem', md: '4rem' },
                lineHeight: 1.2,
                letterSpacing: '-0.02em'
              }}
            >
              Verify Certificate
            </Typography>
            <Typography 
              variant="h3" 
              component="h2"
              sx={{ 
                fontWeight: 600, 
                color: 'white',
                mb: 4,
                fontSize: { xs: '1.5rem', md: '2rem' },
                lineHeight: 1.4,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
              }}
            >
              Secure & Trusted Digital Certification
            </Typography>
            <Typography 
              variant="h6" 
              color="white" 
              paragraph 
              sx={{ 
                mb: 8,
                fontSize: { xs: '1rem', md: '1.2rem' },
                fontWeight: 400,
                maxWidth: '700px',
                mx: 'auto',
                lineHeight: 1.6,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
              }}
            >
              Verify academic and professional credentials instantly with our blockchain-verified certificate authentication system
            </Typography>
          </Box>
        </motion.div>

        {/* Verification Form */}
        {userToken ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <StyledPaper sx={{ p: 4, mb: 4 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={8}>
                  <TextField
                    fullWidth
                    label="Enter Certificate ID"
                    value={certificateId}
                    onChange={(e) => setCertificateId(e.target.value)}
                    placeholder="e.g., CERT-2023-001"
                    variant="outlined"
                    required
                    sx={{ 
                      '& .MuiOutlinedInput-root': {
                        background: 'white',
                        borderRadius: 2,
                        '& fieldset': {
                          borderColor: '#cbd5e1',
                        },
                        '&:hover fieldset': {
                          borderColor: '#94a3b8',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#3b82f6',
                        }
                      }
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Fingerprint sx={{ color: '#3b82f6' }} />
                        </InputAdornment>
                      ),
                      sx: {
                        borderRadius: 2,
                        py: 1.5
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      size="large"
                      disabled={loading}
                      sx={{ 
                        height: '100%',
                        py: 2,
                        fontSize: '1.1rem',
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                        boxShadow: '0 8px 25px rgba(59, 130, 246, 0.3)',
                        '&:hover': {
                          boxShadow: '0 12px 35px rgba(59, 130, 246, 0.4)',
                        }
                      }}
                    >
                      {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Verify Certificate'}
                    </Button>
                  </motion.div>
                </Grid>
              </Grid>
            </form>
                    
            {loading && (
              <Box sx={{ mt: 3 }}>
                <LinearProgress 
                  sx={{ 
                    borderRadius: 2,
                    '& .MuiLinearProgress-bar': {
                      background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #93c5fd)'
                    }
                  }} 
                />
              </Box>
            )}
          </StyledPaper>
        </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <StyledPaper sx={{ p: 4, mb: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="textSecondary" sx={{ mb: 2, color: '#64748b' }}>
                Please log in to verify certificates
              </Typography>
              <Button
                variant="contained"
                color="primary"
                size="large"
                component={Link}
                to="/user/login"
                sx={{ 
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                  '&:hover': {
                    boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
                  }
                }}
              >
                Go to Login
              </Button>
            </StyledPaper>
          </motion.div>
        )}

        {/* Success Message */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Alert 
              severity="success" 
              sx={{ 
                mb: 3, 
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                border: '1px solid #bbf7d0',
                color: '#166534'
              }}
            >
              <CheckCircle sx={{ mr: 1, verticalAlign: 'middle' }} />
              {successMessage}
            </Alert>
          </motion.div>
        )}

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3, 
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                border: '1px solid #fecaca',
                color: '#dc2626'
              }}
            >
              <Error sx={{ mr: 1, verticalAlign: 'middle' }} />
              {error}
            </Alert>
          </motion.div>
        )}

        {/* Certificate Details */}
        {certificate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <StyledCard sx={{ p: 4, mb: 4 }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                mb: 4,
                flexWrap: 'wrap',
                gap: 2
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ 
                    background: 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
                    width: 56,
                    height: 56
                  }}>
                    <Assignment sx={{ fontSize: 28, color: 'white' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" gutterBottom sx={{ color: '#1e293b', fontWeight: 700 }}>
                      Certificate Details
                    </Typography>
                    <Chip
                      label="Verified & Authentic"
                      color="success"
                      variant="filled"
                      icon={<CheckCircle />}
                      sx={{ 
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                        color: 'white'
                      }}
                    />
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <IconButton
                    onClick={() => copyToClipboard(certificate.certificateId)}
                    sx={{ 
                      background: 'rgba(59, 130, 246, 0.1)',
                      '&:hover': {
                        background: 'rgba(59, 130, 246, 0.2)'
                      }
                    }}
                  >
                    <ContentCopy sx={{ color: '#3b82f6' }} />
                  </IconButton>
                  {copied && (
                    <Chip 
                      label="Copied!" 
                      color="success" 
                      size="small" 
                      sx={{ 
                        borderRadius: 2,
                        alignSelf: 'center'
                      }} 
                    />
                  )}
                </Box>
              </Box>

              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <StyledCard variant="outlined" sx={{ height: '100%', p: 3 }}>
                    <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                      <Fingerprint sx={{ verticalAlign: 'middle', mr: 1, color: '#3b82f6' }} />
                      Certificate Information
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Certificate ID
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {certificate.certificateId}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Issue Date
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {formatDate(certificate.createdAt)}
                        </Typography>
                      </Box>
                    </Box>
                  </StyledCard>
                </Grid>
                <Grid item xs={12} md={6}>
                  <StyledCard variant="outlined" sx={{ height: '100%', p: 3 }}>
                    <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                      <Assignment sx={{ verticalAlign: 'middle', mr: 1, color: '#3b82f6' }} />
                      Student Information
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Name
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {certificate.studentName}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ color: '#64748b' }}>
                          Internship Domain
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {certificate.internshipDomain}
                        </Typography>
                      </Box>
                    </Box>
                  </StyledCard>
                </Grid>
                <Grid item xs={12}>
                  <StyledCard variant="outlined" sx={{ p: 3 }}>
                    <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                      <CheckCircle sx={{ verticalAlign: 'middle', mr: 1, color: '#3b82f6' }} />
                      Internship Period
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                      <Chip
                        label={'Start: ' + formatDate(certificate.startDate)}
                        color="primary"
                        variant="outlined"
                        sx={{ borderRadius: 2, color: '#3b82f6', borderColor: '#93c5fd' }}
                      />
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#64748b' }}>
                        to
                      </Typography>
                      <Chip
                        label={'End: ' + formatDate(certificate.endDate)}
                        color="primary"
                        variant="outlined"
                        sx={{ borderRadius: 2, color: '#3b82f6', borderColor: '#93c5fd' }}
                      />
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 2, color: '#64748b' }}>
                      Duration: {(new Date(certificate.endDate) - new Date(certificate.startDate)) / (1000 * 60 * 60 * 24)} days
                    </Typography>
                  </StyledCard>
                </Grid>
              </Grid>

              {/* Action Buttons */}
              <Box sx={{ 
                textAlign: 'center', 
                mt: 4,
                display: 'flex', 
                justifyContent: 'center', 
                gap: 3, 
                flexWrap: 'wrap'
              }}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    component={Link}
                    to={`/certificate/${certificate.certificateId}`}
                    target="_blank"
                    startIcon={<Assignment />}
                    sx={{ 
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                      '&:hover': {
                        boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
                      }
                    }}
                  >
                    View Certificate
                  </Button>
                </motion.div>
              </Box>
            </StyledCard>
          </motion.div>
        )}

        {/* Info Section */}
        {!certificate && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <StyledPaper sx={{ p: 4, mt: 4 }}>
              <Typography variant="h5" gutterBottom sx={{ color: '#1e293b', fontWeight: 600, mb: 3 }}>
                How to Verify Your Certificate
              </Typography>
              <Grid container spacing={3}>
                {[
                  { step: 1, title: 'Obtain Certificate ID', desc: 'Get your certificate ID from your certificate document or official communication' },
                  { step: 2, title: 'Enter ID', desc: 'Type the certificate ID in the field above' },
                  { step: 3, title: 'Verify', desc: 'Click "Verify Certificate" to check authenticity' },
                  { step: 4, title: 'Access', desc: 'View details and download your verified certificate' }
                ].map((item, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      p: 3,
                      background: 'white',
                      borderRadius: 2,
                      minHeight: 160,
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 10px 25px rgba(59, 130, 246, 0.1)',
                      }
                    }}>
                      <Box sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2
                      }}>
                        <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>
                          {item.step}
                        </Typography>
                      </Box>
                      <Typography variant="h6" sx={{ color: '#1e293b', mb: 1, fontWeight: 600, textAlign: 'center' }}>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center', color: '#64748b' }}>
                        {item.desc}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
              <Box sx={{ mt: 3, p: 3, background: 'rgba(254, 243, 199, 0.3)', borderRadius: 2, border: '1px solid #fde68a' }}>
                <Typography variant="body2" color="textSecondary" sx={{ color: '#92400e' }}>
                  <strong>Note:</strong> Only valid certificates issued by our system can be verified. 
                  Contact the issuing authority if you believe there is an error.
                </Typography>
              </Box>
            </StyledPaper>
          </motion.div>
        )}
      </Container>
    </Box>
  );
};

export default VerifyCertificate;