// scripts/seed-fhir-data.js
// Script to seed the FHIR server with sample RCM data

const FHIR_BASE = process.env.FHIR_BASE || 'http://localhost:8080/fhir';

// Sample data for seeding
const sampleData = {
  patients: [
    {
      resourceType: "Patient",
      id: "P-12345",
      name: [{ given: ["Ahmed"], family: "Al-Rashid" }],
      gender: "male",
      birthDate: "1985-03-15",
      address: [{ city: "Muscat", country: "Oman" }],
      telecom: [{ system: "phone", value: "+968-1234-5678" }]
    },
    {
      resourceType: "Patient",
      id: "P-12346",
      name: [{ given: ["Fatima"], family: "Al-Zahra" }],
      gender: "female",
      birthDate: "1990-07-22",
      address: [{ city: "Dubai", country: "UAE" }],
      telecom: [{ system: "phone", value: "+971-9876-5432" }]
    },
    {
      resourceType: "Patient",
      id: "P-12347",
      name: [{ given: ["Omar"], family: "Al-Hassan" }],
      gender: "male",
      birthDate: "1978-11-08",
      address: [{ city: "Riyadh", country: "Saudi Arabia" }],
      telecom: [{ system: "phone", value: "+966-5555-1234" }]
    },
    {
      resourceType: "Patient",
      id: "P-12348",
      name: [{ given: ["Aisha"], family: "Al-Mansouri" }],
      gender: "female",
      birthDate: "1992-04-12",
      address: [{ city: "Kuwait City", country: "Kuwait" }],
      telecom: [{ system: "phone", value: "+965-7777-8888" }]
    }
  ],
  
  practitioners: [
    {
      resourceType: "Practitioner",
      id: "DR-001",
      name: [{ given: ["Sarah"], family: "Al-Mansouri" }],
      gender: "female",
      qualification: [{ code: { text: "MD" } }]
    },
    {
      resourceType: "Practitioner",
      id: "DR-002",
      name: [{ given: ["Omar"], family: "Al-Hassan" }],
      gender: "male",
      qualification: [{ code: { text: "MD" } }]
    },
    {
      resourceType: "Practitioner",
      id: "DR-003",
      name: [{ given: ["Aisha"], family: "Al-Mansouri" }],
      gender: "female",
      qualification: [{ code: { text: "MD" } }]
    },
    {
      resourceType: "Practitioner",
      id: "DR-004",
      name: [{ given: ["Khalid"], family: "Al-Rashid" }],
      gender: "male",
      qualification: [{ code: { text: "MD" } }]
    }
  ],
  
  organizations: [
    {
      resourceType: "Organization",
      id: "INS-001",
      name: "Oman Insurance Company",
      type: [{ text: "Insurance Company" }]
    },
    {
      resourceType: "Organization",
      id: "INS-002",
      name: "Takaful Insurance",
      type: [{ text: "Insurance Company" }]
    },
    {
      resourceType: "Organization",
      id: "INS-003",
      name: "Gulf Insurance Group",
      type: [{ text: "Insurance Company" }]
    }
  ],
  
  coverage: [
    {
      resourceType: "Coverage",
      id: "COV-001",
      status: "active",
      type: { text: "Comprehensive" },
      subscriber: { reference: "Patient/P-12345" },
      beneficiary: { reference: "Patient/P-12345" },
      payor: [{ display: "Oman Insurance Company" }],
      period: { start: "2025-01-01", end: "2025-12-31" },
      costToBeneficiary: [
        { type: { text: "copay" }, valueMoney: { value: 25 } },
        { type: { text: "deductible" }, valueMoney: { value: 500 } },
        { type: { text: "coinsurance" }, valueMoney: { value: 20 } },
        { type: { text: "out-of-pocket-max" }, valueMoney: { value: 5000 } }
      ]
    },
    {
      resourceType: "Coverage",
      id: "COV-002",
      status: "active",
      type: { text: "Standard" },
      subscriber: { reference: "Patient/P-12346" },
      beneficiary: { reference: "Patient/P-12346" },
      payor: [{ display: "Takaful Insurance" }],
      period: { start: "2025-01-01", end: "2025-12-31" },
      costToBeneficiary: [
        { type: { text: "copay" }, valueMoney: { value: 35 } },
        { type: { text: "deductible" }, valueMoney: { value: 750 } },
        { type: { text: "coinsurance" }, valueMoney: { value: 25 } },
        { type: { text: "out-of-pocket-max" }, valueMoney: { value: 7500 } }
      ]
    },
    {
      resourceType: "Coverage",
      id: "COV-003",
      status: "active",
      type: { text: "Premium" },
      subscriber: { reference: "Patient/P-12347" },
      beneficiary: { reference: "Patient/P-12347" },
      payor: [{ display: "Gulf Insurance Group" }],
      period: { start: "2025-02-01", end: "2026-01-31" },
      costToBeneficiary: [
        { type: { text: "copay" }, valueMoney: { value: 15 } },
        { type: { text: "deductible" }, valueMoney: { value: 250 } },
        { type: { text: "coinsurance" }, valueMoney: { value: 15 } },
        { type: { text: "out-of-pocket-max" }, valueMoney: { value: 3000 } }
      ]
    }
  ],
  
  encounters: [
    {
      resourceType: "Encounter",
      id: "ENC-001",
      status: "finished",
      class: { code: "AMB", display: "Ambulatory" },
      subject: { reference: "Patient/P-12345" },
      participant: [{ individual: { reference: "Practitioner/DR-001" } }],
      period: { start: "2025-08-25", end: "2025-08-25" },
      reasonCode: [{ text: "Hypertension follow-up" }]
    },
    {
      resourceType: "Encounter",
      id: "ENC-002",
      status: "finished",
      class: { code: "AMB", display: "Ambulatory" },
      subject: { reference: "Patient/P-12346" },
      participant: [{ individual: { reference: "Practitioner/DR-002" } }],
      period: { start: "2025-08-24", end: "2025-08-24" },
      reasonCode: [{ text: "Knee injury evaluation" }]
    },
    {
      resourceType: "Encounter",
      id: "ENC-003",
      status: "finished",
      class: { code: "AMB", display: "Ambulatory" },
      subject: { reference: "Patient/P-12347" },
      participant: [{ individual: { reference: "Practitioner/DR-003" } }],
      period: { start: "2025-08-23", end: "2025-08-23" },
      reasonCode: [{ text: "Fracture treatment" }]
    }
  ],
  
  claims: [
    {
      resourceType: "Claim",
      id: "CLM-001",
      status: "active",
      type: { text: "Medical" },
      patient: { reference: "Patient/P-12345" },
      encounter: [{ reference: "Encounter/ENC-001" }],
      created: "2025-08-26",
      insurer: { display: "Oman Insurance Company" },
      item: [
        {
          sequence: 1,
          productOrService: { coding: [{ code: "99213", display: "Office visit" }] },
          quantity: { value: 1 },
          unitPrice: { value: 150 }
        }
      ],
      total: { value: 150 }
    },
    {
      resourceType: "Claim",
      id: "CLM-002",
      status: "active",
      type: { text: "Medical" },
      patient: { reference: "Patient/P-12346" },
      encounter: [{ reference: "Encounter/ENC-002" }],
      created: "2025-08-25",
      insurer: { display: "Takaful Insurance" },
      item: [
        {
          sequence: 1,
          productOrService: { coding: [{ code: "97110", display: "Therapeutic exercise" }] },
          quantity: { value: 2 },
          unitPrice: { value: 75 }
        }
      ],
      total: { value: 150 }
    },
    {
      resourceType: "Claim",
      id: "CLM-003",
      status: "active",
      type: { text: "Medical" },
      patient: { reference: "Patient/P-12347" },
      encounter: [{ reference: "Encounter/ENC-003" }],
      created: "2025-08-24",
      insurer: { display: "Gulf Insurance Group" },
      item: [
        {
          sequence: 1,
          productOrService: { coding: [{ code: "27236", display: "Open treatment of femoral shaft fracture" }] },
          quantity: { value: 1 },
          unitPrice: { value: 2500 }
        }
      ],
      total: { value: 2500 }
    }
  ],
  
  conditions: [
    {
      resourceType: "Condition",
      id: "COND-001",
      clinicalStatus: { coding: [{ code: "active", display: "Active" }] },
      code: { coding: [{ code: "I10", display: "Essential hypertension" }] },
      subject: { reference: "Patient/P-12345" },
      onsetDateTime: "2025-01-01"
    },
    {
      resourceType: "Condition",
      id: "COND-002",
      clinicalStatus: { coding: [{ code: "active", display: "Active" }] },
      code: { coding: [{ code: "S83.401A", display: "Sprain of medial collateral ligament of right knee" }] },
      subject: { reference: "Patient/P-12346" },
      onsetDateTime: "2025-08-20"
    },
    {
      resourceType: "Condition",
      id: "COND-003",
      clinicalStatus: { coding: [{ code: "active", display: "Active" }] },
      code: { coding: [{ code: "S72.001A", display: "Fracture of unspecified part of femur" }] },
      subject: { reference: "Patient/P-12347" },
      onsetDateTime: "2025-08-15"
    }
  ],
  
  procedures: [
    {
      resourceType: "Procedure",
      id: "PROC-001",
      status: "completed",
      code: { coding: [{ code: "99213", display: "Office visit" }] },
      subject: { reference: "Patient/P-12345" },
      encounter: { reference: "Encounter/ENC-001" },
      performedDateTime: "2025-08-25"
    },
    {
      resourceType: "Procedure",
      id: "PROC-002",
      status: "completed",
      code: { coding: [{ code: "97110", display: "Therapeutic exercise" }] },
      subject: { reference: "Patient/P-12346" },
      encounter: { reference: "Encounter/ENC-002" },
      performedDateTime: "2025-08-24"
    },
    {
      resourceType: "Procedure",
      id: "PROC-003",
      status: "completed",
      code: { coding: [{ code: "27236", display: "Open treatment of femoral shaft fracture" }] },
      subject: { reference: "Patient/P-12347" },
      encounter: { reference: "Encounter/ENC-003" },
      performedDateTime: "2025-08-23"
    }
  ]
};

async function seedFHIRData() {
  console.log('🌱 Starting FHIR data seeding...');
  
  try {
    // Seed patients
    console.log('📋 Seeding patients...');
    for (const patient of sampleData.patients) {
      await createFHIRResource('Patient', patient);
    }
    
    // Seed practitioners
    console.log('👨‍⚕️ Seeding practitioners...');
    for (const practitioner of sampleData.practitioners) {
      await createFHIRResource('Practitioner', practitioner);
    }
    
    // Seed organizations
    console.log('🏢 Seeding organizations...');
    for (const organization of sampleData.organizations) {
      await createFHIRResource('Organization', organization);
    }
    
    // Seed coverage
    console.log('🛡️ Seeding coverage...');
    for (const coverage of sampleData.coverage) {
      await createFHIRResource('Coverage', coverage);
    }
    
    // Seed encounters
    console.log('🏥 Seeding encounters...');
    for (const encounter of sampleData.encounters) {
      await createFHIRResource('Encounter', encounter);
    }
    
    // Seed claims
    console.log('📄 Seeding claims...');
    for (const claim of sampleData.claims) {
      await createFHIRResource('Claim', claim);
    }
    
    // Seed conditions
    console.log('🔍 Seeding conditions...');
    for (const condition of sampleData.conditions) {
      await createFHIRResource('Condition', condition);
    }
    
    // Seed procedures
    console.log('⚕️ Seeding procedures...');
    for (const procedure of sampleData.procedures) {
      await createFHIRResource('Procedure', procedure);
    }
    
    console.log('✅ FHIR data seeding completed successfully!');
    console.log(`📊 Created ${sampleData.patients.length} patients`);
    console.log(`👨‍⚕️ Created ${sampleData.practitioners.length} practitioners`);
    console.log(`🏢 Created ${sampleData.organizations.length} organizations`);
    console.log(`🛡️ Created ${sampleData.coverage.length} coverage records`);
    console.log(`🏥 Created ${sampleData.encounters.length} encounters`);
    console.log(`📄 Created ${sampleData.claims.length} claims`);
    console.log(`🔍 Created ${sampleData.conditions.length} conditions`);
    console.log(`⚕️ Created ${sampleData.procedures.length} procedures`);
    
  } catch (error) {
    console.error('❌ Error seeding FHIR data:', error);
    process.exit(1);
  }
}

async function createFHIRResource(resourceType, resource) {
  try {
    const response = await fetch(`${FHIR_BASE}/${resourceType}/${resource.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/fhir+json',
        'Accept': 'application/fhir+json'
      },
      body: JSON.stringify(resource)
    });
    
    if (!response.ok) {
      throw new Error(`Failed to create ${resourceType} ${resource.id}: ${response.status} ${response.statusText}`);
    }
    
    console.log(`✅ Created ${resourceType} ${resource.id}`);
    return await response.json();
  } catch (error) {
    console.error(`❌ Failed to create ${resourceType} ${resource.id}:`, error.message);
    throw error;
  }
}

// Check if running in Node.js environment
if (typeof window === 'undefined') {
  // Node.js environment - run the seeding
  seedFHIRData();
} else {
  // Browser environment - export for use
  window.seedFHIRData = seedFHIRData;
}

module.exports = { seedFHIRData, sampleData };
