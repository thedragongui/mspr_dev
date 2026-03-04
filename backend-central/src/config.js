require('dotenv').config();

const countryUrls = {
  BR: process.env.BACKEND_BR_URL || 'http://localhost:3000',
  EC: process.env.BACKEND_EC_URL || '',
  CO: process.env.BACKEND_CO_URL || '',
};

module.exports = {
  port: parseInt(process.env.PORT, 10) || 4000,
  countryUrls: Object.fromEntries(
    Object.entries(countryUrls).filter(([, url]) => url)
  ),
};
