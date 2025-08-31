/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { 
        source: "/fhir/:path*", 
        destination: "http://localhost:8080/fhir/:path*" 
      }
    ];
  },
  
  // Additional headers for better FHIR compatibility
  async headers() {
    return [
      {
        source: '/fhir/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*'
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS'
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Accept, Authorization'
          }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
