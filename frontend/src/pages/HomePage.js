import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Button,
  Box,
  useScrollTrigger,
  Fab,
  Zoom
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import {
  Security,
  Verified,
  CloudUpload,
  PictureAsPdf,
  KeyboardArrowUp,
  VerifiedUser
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { styled } from '@mui/material/styles';

const StyledFab = styled(Fab)({
  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
  color: 'white',
  boxShadow: '0 8px 25px rgba(99,102,241,0.4)',
  '&:hover': {
    boxShadow: '0 12px 35px rgba(99,102,241,0.6)',
  },
});

function ScrollTop(props) {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Zoom in={trigger}>
      <StyledFab
        size="small"
        onClick={handleClick}
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
      >
        <KeyboardArrowUp />
      </StyledFab>
    </Zoom>
  );
}

const HomePage = () => {
  const navigate = useNavigate();
  const userToken = localStorage.getItem('userToken');

  const features = [
    {
      icon: <Security sx={{ fontSize: 40, color: '#a78bfa' }} />,
      title: 'Secure Verification',
      description: 'Verify the authenticity of certificates using secure blockchain-level validation.',
      delay: 0.1
    },
    {
      icon: <CloudUpload sx={{ fontSize: 40, color: '#c084fc' }} />,
      title: 'Bulk Upload',
      description: 'Admins can upload multiple certificates using structured Excel sheets.',
      delay: 0.2
    },
    {
      icon: <PictureAsPdf sx={{ fontSize: 40, color: '#e879f9' }} />,
      title: 'PDF Download',
      description: 'Download certificates with digital signatures and watermark security.',
      delay: 0.3
    },
    {
      icon: <Verified sx={{ fontSize: 40, color: '#818cf8' }} />,
      title: 'Instant Validation',
      description: 'Get real-time validation results with detailed authenticity reports.',
      delay: 0.4
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Certificates Verified' },
    { number: '99.9%', label: 'Accuracy Rate' },
    { number: '24/7', label: 'Support Available' },
    { number: '100%', label: 'Secure Platform' }
  ];

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)'
    }}>

      {/* HERO SECTION */}
      <Box sx={{
        textAlign: 'center',
        mb: 12,
        py: 12,
        background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 40%, #8b5cf6 100%)',
        color: 'white'
      }}>
        <Container maxWidth="md">
          <Typography variant="h1" sx={{
            fontWeight: 800,
            mb: 3,
            fontSize: { xs: '2.5rem', md: '4rem' }
          }}>
            Certificate Verification
          </Typography>

          <Typography variant="h4" sx={{ mb: 4 }}>
            Secure & Trusted Digital Certification
          </Typography>

          <Typography
            variant="h6"
            sx={{
              mb: 8,
              maxWidth: '700px',
              mx: 'auto',
              lineHeight: 1.6,
              opacity: 0.95
            }}
          >
            Verify academic and professional credentials instantly with our secure digital certificate authentication platform.
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, flexWrap: 'wrap' }}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="contained"
                size="large"
                component={Link}
                to="/verify"
                startIcon={<VerifiedUser sx={{ color: '#4f46e5' }} />}
                sx={{
                  px: 6,
                  py: 3,
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
                  color: '#4f46e5',
                  borderRadius: 3,
                  boxShadow: '0 10px 30px rgba(79,70,229,0.3)',
                  '&:hover': {
                    boxShadow: '0 15px 40px rgba(79,70,229,0.45)',
                  }
                }}
              >
                Verify Certificate
              </Button>
            </motion.div>

            {userToken && (
              <motion.div whileHover={{ scale: 1.05 }}>
                <Button
                  variant="outlined"
                  size="large"
                  component={Link}
                  to="/user/dashboard"
                  sx={{
                    px: 6,
                    py: 3,
                    color: 'white',
                    borderColor: 'white',
                    borderRadius: 3,
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.1)',
                    }
                  }}
                >
                  My Dashboard
                </Button>
              </motion.div>
            )}
          </Box>
        </Container>
      </Box>

      <Container sx={{ py: 10 }}>

        {/* STATS */}
        <Grid container spacing={6} sx={{ mb: 12 }}>
          {stats.map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <motion.div whileHover={{ y: -8 }}>
                <Box sx={{
                  p: 5,
                  textAlign: 'center',
                  borderRadius: 4,
                  background: 'rgba(255,255,255,0.06)',
                  backdropFilter: 'blur(15px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.35)'
                }}>
                  <Typography variant="h3" sx={{ color: '#a78bfa', fontWeight: 700 }}>
                    {stat.number}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)', mt: 1 }}>
                    {stat.label}
                  </Typography>
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* FEATURES */}
        <Box sx={{ mb: 12 }}>
          <Typography variant="h3" align="center" sx={{ color: 'white', mb: 2 }}>
            Powerful Features
          </Typography>
          <Typography align="center" sx={{ color: 'rgba(255,255,255,0.7)', mb: 8 }}>
            Everything you need for seamless certificate verification and management
          </Typography>

          <Grid container spacing={6}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <motion.div whileHover={{ y: -10 }}>
                  <Box sx={{
                    p: 5,
                    textAlign: 'center',
                    borderRadius: 4,
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.35)'
                  }}>
                    <Box sx={{ mb: 3 }}>{feature.icon}</Box>
                    <Typography sx={{ color: 'white', fontWeight: 600, mb: 2 }}>
                      {feature.title}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>
                      {feature.description}
                    </Typography>
                  </Box>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* HOW IT WORKS */}
        <Box sx={{ textAlign: 'center', mb: 12 }}>
          <Typography variant="h3" sx={{ color: 'white', mb: 2 }}>
            How It Works
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.7)', mb: 8 }}>
            Simple steps to verify and authenticate certificates
          </Typography>

          <Grid container spacing={6}>
            {['Admin Upload', 'Student Verification', 'Instant Validation', 'Documentation'].map((step, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <motion.div whileHover={{ y: -10 }}>
                  <Box sx={{
                    p: 5,
                    borderRadius: 4,
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.35)'
                  }}>
                    <Box sx={{
                      width: 70,
                      height: 70,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 3
                    }}>
                      <Typography sx={{ color: 'white', fontWeight: 700 }}>
                        {i + 1}
                      </Typography>
                    </Box>
                    <Typography sx={{ color: 'white', fontWeight: 600, mb: 1 }}>
                      {step}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>
                      Secure process ensures trusted certificate validation.
                    </Typography>
                  </Box>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>

      </Container>

      {/* FOOTER */}
      <Box sx={{
        textAlign: 'center',
        py: 6,
        background: 'linear-gradient(135deg, #111827 0%, #1e1b4b 100%)',
        color: 'white',
        mt: 'auto'
      }}>
        <Typography>
          © 2026 Certify Portal. All rights reserved.
        </Typography>
      </Box>

      <ScrollTop />
    </Box>
  );
};

export default HomePage;