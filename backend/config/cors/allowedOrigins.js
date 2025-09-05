export const allowedOrigins = [
    process.env.CLIENT_API_URL,
    process.env.CLIENT_API_URL1,
    process.env.CLIENT_API_URL2,
    process.env.CLIENT_ORIGIN_PROD
  ].filter(Boolean);
  

  console.log('[API Config] Connections Info:', {
      AllowedOrigins: `App should be connected to: ${ allowedOrigins }`
  })
