import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Button,
  CircularProgress,
  Alert,
  Typography,
  styled,
} from "@mui/material";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { SaveAlt, ArrowBack } from "@mui/icons-material";
import axios from "axios";

/* ================= STYLED CERTIFICATE ================= */

const StyledCertificate = styled(Box)(() => ({
  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
  border: "18px solid #1e3a8a",
  borderRadius: "16px",
  boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
  transition: "0.4s ease",
  "&:hover": {
    transform: "scale(1.01)",
  },
}));

/* ================= COMPONENT ================= */

const CertificateTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const certificateRef = useRef();

  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  /* ================= FETCH ================= */

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const token = localStorage.getItem("userToken");
        if (!token) {
          setError("You must be logged in");
          return;
        }

        const { data } = await axios.get(
          `http://localhost:5000/api/certificates/user/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (data.success) {
          setCertificate(data.data);
        } else {
          setError("Certificate not found");
        }
      } catch (err) {
        setError("Error fetching certificate");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCertificate();
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${date.getFullYear()}`;
  };

  const downloadPDF = async () => {
    if (!certificateRef.current) return;
    setDownloading(true);

    const canvas = await html2canvas(certificateRef.current, {
      scale: 3,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("landscape", "pt", [
      canvas.width,
      canvas.height,
    ]);

    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save(`certificate-${certificate.certificateId}.pdf`);

    setDownloading(false);
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress size={70} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 6 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ py: 6, background: "linear-gradient(135deg,#eef2ff,#e0e7ff)", minHeight: "100vh" }}>
      <Container maxWidth="lg">

        {/* HEADER */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 4, flexWrap: "wrap" }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              background: "linear-gradient(90deg,#1e3a8a,#3b82f6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Certificate Preview
          </Typography>

          <Button
            variant="contained"
            startIcon={downloading ? <CircularProgress size={20} color="inherit" /> : <SaveAlt />}
            onClick={downloadPDF}
            disabled={downloading}
            sx={{
              px: 3,
              py: 1,
              borderRadius: "30px",
              fontWeight: 600,
              background: "linear-gradient(90deg,#1e3a8a,#3b82f6)",
              transition: "0.3s",
              "&:hover": {
                transform: "scale(1.05)",
                boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
              },
            }}
          >
            {downloading ? "Generating..." : "Download"}
          </Button>
        </Box>

        {/* CERTIFICATE */}
        <Box ref={certificateRef} sx={{ width: 900, height: 600, mx: "auto" }}>
          <StyledCertificate sx={{ width: "100%", height: "100%" }}>
            <Box sx={{ p: 6, textAlign: "center" }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 900,
                  letterSpacing: 5,
                  color: "#1e3a8a",
                  mb: 1,
                }}
              >
                CERTIFICATE
              </Typography>

              <Typography variant="h5" sx={{ mb: 4, color: "#475569" }}>
                OF INTERNSHIP COMPLETION
              </Typography>

              <Typography sx={{ mb: 2 }}>
                This is to certify that
              </Typography>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  borderBottom: "2px solid #cbd5e1",
                  display: "inline-block",
                  px: 3,
                  mb: 3,
                }}
              >
                {certificate.studentName}
              </Typography>

              <Typography sx={{ mb: 2 }}>
                has successfully completed internship in
              </Typography>

              <Typography variant="h5" sx={{ mb: 2, color: "#1e40af" }}>
                {certificate.internshipDomain}
              </Typography>

              <Typography sx={{ fontStyle: "italic", mt: 3 }}>
                {formatDate(certificate.startDate)} to{" "}
                {formatDate(certificate.endDate)}
              </Typography>

              <Typography sx={{ mt: 2 }}>
                {formatDate(certificate.issueDate)}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "space-between", px: 6, pb: 4 }}>
              <Typography sx={{ fontWeight: 500 }}>Authorized Signature</Typography>
              <Typography>ID: {certificate.certificateId}</Typography>
            </Box>
          </StyledCertificate>
        </Box>

        {/* LAST LINE */}
        <Typography sx={{ textAlign: "center", mt: 4, fontStyle: "italic" }}>
          Click the download button to save your certificate.
        </Typography>

        {/* BACK BUTTON FIXED */}
        <Box sx={{ textAlign: "center", mt: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => navigate("/user/dashboard")}
            sx={{
              borderRadius: "30px",
              px: 3,
              transition: "0.3s",
              "&:hover": {
                backgroundColor: "#1e3a8a",
                color: "#fff",
                transform: "scale(1.05)",
              },
            }}
          >
            Back
          </Button>
        </Box>

      </Container>
    </Box>
  );
};

export default CertificateTemplate;