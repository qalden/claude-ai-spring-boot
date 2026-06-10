import { init as initApm } from '@elastic/apm-rum';

// Initialize Elastic APM RUM agent before any other instrumentation.
// This patches fetch/XHR to add distributed tracing headers.
const apm = initApm({
  serviceName: 'person-api-frontend',
  serverUrl: import.meta.env.VITE_APM_SERVER_URL ?? 'http://localhost:8200',
  serviceVersion: '1.0.14',
  environment: 'dev',
  // Capture 100% of transactions in dev
  transactionSampleRate: 1.0,
  // Enable distributed tracing correlation between frontend and backend
  // Injects traceparent header into XHR/fetch requests to these origins
  distributedTracingOrigins: [
    import.meta.env.VITE_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:8000',
  ],
});

export default apm;
