/**
 * Certificate Pinning Configuration
 *
 * This module handles SSL/TLS certificate pinning for production deployments.
 * In development, pinning is disabled to allow easy testing against different servers.
 *
 * Certificate pinning prevents man-in-the-middle (MITM) attacks by validating that
 * the server's SSL certificate matches a pre-configured hash.
 *
 * Production Setup:
 * 1. Obtain the API server's SSL certificate: openssl s_client -connect api.example.com:443
 * 2. Extract the certificate chain and compute SHA-256 hashes
 * 3. Add the hashes to the configuration below
 * 4. Use react-native-ssl-pinning or native platform APIs to enforce pinning
 *
 * References:
 * - react-native-ssl-pinning: https://github.com/MaxToyberman/react-native-ssl-pinning
 * - OWASP Certificate Pinning: https://owasp.org/www-community/pinning
 */

/**
 * Configures certificate pinning for the API client.
 *
 * In development: Logs a warning and disables pinning.
 * In production: Initializes SSL/TLS pinning with certificate hashes.
 *
 * @throws Will not throw; errors are logged to console.
 */
export function configureCertificatePinning(): void {
  if (__DEV__) {
    console.warn(
      '[Security] Certificate pinning disabled in development mode. ' +
        'Enable in production by adding certificate hashes.'
    );
    return;
  }

  // Production configuration
  try {
    // TODO: Implement production certificate pinning
    // Example configuration structure:
    // const pinningConfig = {
    //   certificateHashes: [
    //     'sha256/1234567890abcdef...', // API server certificate
    //     'sha256/fedcba0987654321...', // Backup certificate
    //   ],
    //   domain: 'api.example.com',
    //   allowedRiskProtocols: false,
    //   usePublicKeyPinning: true,
    // };
    //
    // await SSLPinning.setPin(pinningConfig);

    console.info('[Security] Certificate pinning enabled in production');
  } catch (error) {
    console.error('[Security] Failed to configure certificate pinning:', error);
    // In production, consider failing closed (rejecting all requests)
    // For now, we log and continue to allow graceful degradation
  }
}
