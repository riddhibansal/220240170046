import React, { useState } from 'react';
import { registerUser, authenticateUser, logEvent } from './services/api';
import { Button, TextField, Container, Typography, Box } from '@mui/material';
import ShortenUrlForm from './components/ShortenUrlForm.jsx';


function App() {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: '',
  });

  const [authData, setAuthData] = useState(null);
  const [logMessage, setLogMessage] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async () => {
    try {
      const regResult = await registerUser(formData);
      setLogMessage(JSON.stringify(regResult));
      await logEvent({
        stack: 'frontend',
        level: 'info',
        package: 'auth',
        message: 'User registered'
      });
    } catch (err) {
      setLogMessage('Registration failed');
    }
  };

  const handleAuthenticate = async () => {
    try {
      const authResult = await authenticateUser(formData);
      setAuthData(authResult);
      setLogMessage('Authenticated successfully');
      await logEvent({
        stack: 'frontend',
        level: 'info',
        package: 'auth',
        message: 'User authenticated'
      });
    } catch (err) {
      setLogMessage('Authentication failed');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>User Registration & Auth</Typography>
      <Box display="flex" flexDirection="column" gap={2}>
        <TextField label="Email" name="email" value={formData.email} onChange={handleChange} />
        <TextField label="Name" name="name" value={formData.name} onChange={handleChange} />
        <TextField label="Mobile No." name="mobileNo" value={formData.mobileNo} onChange={handleChange} />
        <TextField label="GitHub Username" name="githubUsername" value={formData.githubUsername} onChange={handleChange} />
        <TextField label="Roll No" name="rollNo" value={formData.rollNo} onChange={handleChange} />
        <TextField label="Access Code" name="accessCode" value={formData.accessCode} onChange={handleChange} />

        <Button variant="contained" color="primary" onClick={handleRegister}>Register</Button>
        <Button variant="contained" color="secondary" onClick={handleAuthenticate}>Authenticate</Button>
      </Box>
      <Box mt={3}>
        <Typography variant="body1">Logs / Messages:</Typography>
        <pre>{logMessage}</pre>
      </Box>
      {authData && (
        <Box mt={2}>
          <Typography variant="body2" color="green">Access Token: {authData.access_token ? 'Received' : 'None'}</Typography>
        </Box>
      )}
      {authData?.access_token && <ShortenUrlForm token={authData.access_token} />}
    </Container>
  );
}

export default App;
