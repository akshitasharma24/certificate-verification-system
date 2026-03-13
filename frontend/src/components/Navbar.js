import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Menu,
  MenuItem,
  IconButton
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AccountCircle, AdminPanelSettings } from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StyledAppBar = styled(AppBar)(() => ({
  background: 'rgba(255,255,255,0.75)',
  backdropFilter: 'blur(14px)',
  boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
  borderBottom: '1px solid rgba(0,0,0,0.08)',
}));

const NavButton = styled(Button)(({ active }) => ({
  fontWeight: 600,
  borderRadius: 8,
  padding: '6px 14px',
  textTransform: 'none',
  transition: 'all 0.3s ease',
  color: active ? '#2563eb' : '#334155',
  backgroundColor: active ? 'rgba(37,99,235,0.08)' : 'transparent',
  '&:hover': {
    backgroundColor: 'rgba(37,99,235,0.12)',
  }
}));

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const userToken = localStorage.getItem('userToken');
  const userData = localStorage.getItem('userData')
    ? JSON.parse(localStorage.getItem('userData'))
    : null;

  const adminToken = localStorage.getItem('adminToken');

  if (
    location.pathname === '/user/login' ||
    location.pathname === '/admin/login' ||
    location.pathname === '/user/register'
  ) {
    return null;
  }

  return (
    <StyledAppBar position="sticky">
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 4 } }}>

        {/* LEFT SIDE */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              width: 42,
              height: 42,
              boxShadow: '0 4px 15px rgba(59,130,246,0.4)'
            }}
          >
            <AdminPanelSettings sx={{ color: 'white' }} />
          </Avatar>

          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              color: '#1e293b',
              fontWeight: 700,
              textDecoration: 'none',
              letterSpacing: 0.5,
              transition: '0.3s',
              '&:hover': { color: '#2563eb' }
            }}
          >
            Certify Portal
          </Typography>
        </Box>

        {/* RIGHT SIDE */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

          {userToken && userData ? (
            <>
              <Typography
                sx={{
                  color: '#1e293b',
                  fontWeight: 500,
                  display: { xs: 'none', sm: 'block' }
                }}
              >
                Hi, {userData.name.split(' ')[0]}
              </Typography>

              <IconButton onClick={handleMenu} sx={{ color: '#1e293b' }}>
                <AccountCircle />
              </IconButton>

              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{
                  sx: {
                    borderRadius: 3,
                    boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
                  }
                }}
              >
                <MenuItem
                  onClick={() => {
                    navigate('/user/dashboard');
                    handleClose();
                  }}
                >
                  My Dashboard
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    navigate('/verify');
                    handleClose();
                  }}
                >
                  Verify Certificate
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    localStorage.removeItem('userToken');
                    localStorage.removeItem('userData');
                    navigate('/');
                  }}
                >
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : adminToken ? (
            <>
              <Typography
                sx={{
                  color: '#1e293b',
                  fontWeight: 500,
                  display: { xs: 'none', sm: 'block' }
                }}
              >
                Admin
              </Typography>

              <IconButton onClick={handleMenu} sx={{ color: '#1e293b' }}>
                <AccountCircle />
              </IconButton>

              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{
                  sx: {
                    borderRadius: 3,
                    boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
                  }
                }}
              >
                <MenuItem
                  onClick={() => {
                    navigate('/admin/dashboard');
                    handleClose();
                  }}
                >
                  Admin Dashboard
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    localStorage.removeItem('adminToken');
                    navigate('/');
                  }}
                >
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <NavButton
                component={Link}
                to="/user/login"
                active={location.pathname === '/user/login' ? 1 : 0}
              >
                User Login
              </NavButton>

              <NavButton
                component={Link}
                to="/admin/login"
                active={location.pathname === '/admin/login' ? 1 : 0}
                sx={{
                  color: '#ef4444',
                  '&:hover': {
                    backgroundColor: 'rgba(239,68,68,0.08)'
                  }
                }}
              >
                Admin Login
              </NavButton>
            </>
          )}
        </Box>
      </Toolbar>
    </StyledAppBar>
  );
};

export default Navbar;