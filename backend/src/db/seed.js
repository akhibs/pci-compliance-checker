require("dotenv").config();
const pool = require("./pool");

const requirements = [
  {
    req_number: "1.2",
    category: "Network Security",
    title: "Network access controls restrict traffic",
    is_automated: true,
  },
  {
    req_number: "1.3",
    category: "Network Security",
    title: "CDE is protected from untrusted network",
    is_automated: true,
  },
  {
    req_number: "2.2",
    category: "Secure Configuration",
    title: "Vendor supply defaults are changed",
    is_automated: true,
  },
  {
    req_number: "2.3",
    category: "Secure Configuration",
    title: "Non-console admin access is encrypted",
    is_automated: true,
  },
  {
    req_number: "3.4",
    category: "Card Holder Data Protection",
    title: "PAN is secured whenever stored",
    is_automated: true,
  },
  {
    req_number: "4.1",
    category: "Encryption in Transit",
    title: "Strong cryptography used during transmission",
    is_automated: true,
  },
  {
    req_number: "5.2",
    category: "Malware Protection",
    title: "Anti-malware solution is deployed",
    is_automated: true,
  },
  {
    req_number: "6.1",
    category: "Secure Systems",
    title: "Security vulnerabilities are identified",
    is_automated: true,
  },
  {
    req_number: "6.3",
    category: "Secure Systems",
    title: "Security vulnerabilities are addressed timely",
    is_automated: true,
  },
  {
    req_number: "7.2",
    category: "Access Control",
    title: "Access control systems are implemented",
    is_automated: true,
  },
  {
    req_number: "8.2",
    category: "Authentication",
    title: "User Accounts are properly managed",
    is_automated: true,
  },
  {
    req_number: "8.3",
    category: "Authentication",
    title: "User authentication is secured",
    is_automated: true,
  },
  {
    req_number: "10.1",
    category: "Logging & Monitoring",
    title: "Audit logs are implemented",
    is_automated: true,
  },
  {
    req_number: "10.2",
    category: "Logging & Monitoring",
    title: "Audit logs record sufficient details",
    is_automated: true,
  },
  {
    req_number: "10.3",
    category: "Logging & Monitoring",
    title: "Audit logs are protected",
    is_automated: true,
  },
  {
    req_number: "11.3",
    category: "Security Testing",
    title: "Vulnerability scans are performed",
    is_automated: true,
  },
];

async function seed() {
  try {
    for (const req of requirements) {
      await pool.query(
        `INSERT INTO pci_requirements (req_number, category, title, is_automated) VALUES ($1, $2, $3, $4) ON CONFLICT (req_number) DO NOTHING`,
        [req.req_number, req.category, req.title, req.is_automated],
      );
    }
    console.log(`Seeded ${requirements.length} PCI DSS requirements`);
    process.exit(0);
  } catch (err) {
    console.error("Seed Failed:", err.message);
    process.exit(1);
  }
}

seed();
