// Automatic domain detection
const getApiBaseUrl = () => {
  const { hostname, protocol } = window.location;
  
  // Production detection
  if (hostname === 'ai.iconnectgroup.com' || hostname.endsWith('.iconnectgroup.com')) {
    return `${protocol}//apiai.iconnectgroup.com`;
  }
  
  // Development defaults
  return 'http://127.0.0.1:5000';
};

export const BASE_URL = getApiBaseUrl();
export const IS_PRODUCTION = BASE_URL.includes('iconnectgroup.com');

// Debug output
if (!IS_PRODUCTION) {
  console.log(`[DEV] Frontend: ${window.location.origin}`);
  console.log(`[DEV] Backend: ${BASE_URL}`);
}