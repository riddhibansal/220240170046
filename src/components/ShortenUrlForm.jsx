import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Grid, Paper } from '@mui/material';
import { shortenUrl, logEvent } from '../services/api';

const MAX_URLS = 5;

export default function ShortenUrlForm({ token }) {
  const [urls, setUrls] = useState(
    Array(MAX_URLS).fill({ originalUrl: '', validity: 30, shortcode: '' })
  );
  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index] = { ...newUrls[index], [field]: value };
    setUrls(newUrls);
  };

  const isValidUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    const toShorten = urls.filter(u => u.originalUrl.trim() !== '');
    if (toShorten.length === 0) {
      setErrorMsg('Enter at least one URL');
      return;
    }
    for (let i = 0; i < toShorten.length; i++) {
      const u = toShorten[i];
      if (!isValidUrl(u.originalUrl)) {
        setErrorMsg(`URL at row ${i + 1} is invalid`);
        return;
      }
      if (u.validity && isNaN(Number(u.validity))) {
        setErrorMsg(`Validity must be a number at row ${i + 1}`);
        return;
      }
      if (u.shortcode && !/^[a-z0-9]+$/i.test(u.shortcode)) {
        setErrorMsg(`Shortcode must be alphanumeric at row ${i + 1}`);
        return;
      }
    }

    try {
      const promises = toShorten.map(url =>
        shortenUrl({
          originalUrl: url.originalUrl,
          validity: url.validity || 30,
          shortcode: url.shortcode || undefined,
        })
      );

      const responses = await Promise.all(promises);

      setResults(responses);

      await logEvent({
        stack: 'frontend',
        level: 'info',
        package: 'shortener',
        message: `Shortened ${responses.length} URLs`,
      });

    } catch (err) {
      setErrorMsg('Error shortening URLs');
      await logEvent({
        stack: 'frontend',
        level: 'error',
        package: 'shortener',
        message: 'Failed to shorten URLs',
      });
    }
  };

  return (
    <Box mt={4}>
      <Typography variant="h6" gutterBottom>Shorten URLs</Typography>
      {errorMsg && <Typography color="error">{errorMsg}</Typography>}
      {urls.map((url, idx) => (
        <Grid container spacing={2} key={idx} alignItems="center" sx={{ mb: 1 }}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Original URL"
              value={url.originalUrl}
              onChange={(e) => handleChange(idx, 'originalUrl', e.target.value)}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              fullWidth
              label="Validity (min)"
              value={url.validity}
              onChange={(e) => handleChange(idx, 'validity', e.target.value)}
              type="number"
              inputProps={{ min: 1 }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              fullWidth
              label="Custom shortcode"
              value={url.shortcode}
              onChange={(e) => handleChange(idx, 'shortcode', e.target.value)}
            />
          </Grid>
        </Grid>
      ))}
      <Button variant="contained" onClick={handleSubmit}>Shorten URLs</Button>

      <Box mt={4}>
        <Typography variant="h6" gutterBottom>Results</Typography>
        {results.map((res, idx) => (
          <Paper key={idx} sx={{ p: 2, mb: 1 }}>
            <Typography>Short URL: {res.shortUrl || 'Error'}</Typography>
            <Typography>Expires At: {res.expiryDate || 'N/A'}</Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}