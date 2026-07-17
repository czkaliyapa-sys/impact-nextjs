import { neon } from '@neondatabase/serverless';

const DATABASE_URL = 'postgresql://neondb_owner:npg_NhW6wJRok4vM@ep-ancient-sky-apkixvcj-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const sql = neon(DATABASE_URL);

const steps = [
  {
    name: 'impact_jobs table',
    stmt: `CREATE TABLE IF NOT EXISTS impact_jobs (
      id               SERIAL PRIMARY KEY,
      title            VARCHAR(255) NOT NULL,
      category         VARCHAR(100) NOT NULL,
      location         VARCHAR(255) NOT NULL,
      region           VARCHAR(100) NOT NULL,
      type             VARCHAR(50)  NOT NULL DEFAULT 'Full Time',
      salary           VARCHAR(120) NOT NULL,
      pay_min          DECIMAL(8,2) DEFAULT NULL,
      pay_max          DECIMAL(8,2) DEFAULT NULL,
      hours            VARCHAR(100) DEFAULT NULL,
      description      TEXT NOT NULL,
      full_description TEXT DEFAULT NULL,
      requirements     TEXT DEFAULT NULL,
      benefits         TEXT DEFAULT NULL,
      tags             VARCHAR(500) DEFAULT NULL,
      is_featured      BOOLEAN NOT NULL DEFAULT FALSE,
      is_urgent        BOOLEAN NOT NULL DEFAULT FALSE,
      status           VARCHAR(20)  NOT NULL DEFAULT 'draft',
      dbs_required     VARCHAR(150) DEFAULT 'Enhanced DBS required',
      driver_preferred BOOLEAN NOT NULL DEFAULT FALSE,
      closing_date     DATE DEFAULT NULL,
      start_date       VARCHAR(60)  DEFAULT 'ASAP',
      views            INTEGER NOT NULL DEFAULT 0,
      created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at       TIMESTAMP NOT NULL DEFAULT NOW()
    )`
  },
  {
    name: 'impact_applications table',
    stmt: `CREATE TABLE IF NOT EXISTS impact_applications (
      id               SERIAL PRIMARY KEY,
      ref_number       VARCHAR(20)  NOT NULL UNIQUE,
      job_id           INTEGER NOT NULL REFERENCES impact_jobs(id) ON DELETE CASCADE,
      first_name       VARCHAR(100) NOT NULL,
      last_name        VARCHAR(100) NOT NULL,
      email            VARCHAR(255) NOT NULL,
      phone            VARCHAR(50)  NOT NULL,
      postcode         VARCHAR(20)  NOT NULL,
      address          VARCHAR(500) DEFAULT NULL,
      right_to_work    VARCHAR(100) NOT NULL,
      ni_number        VARCHAR(20)  DEFAULT NULL,
      experience       VARCHAR(60)  NOT NULL,
      current_position VARCHAR(255) DEFAULT NULL,
      preferred_hours  VARCHAR(100) NOT NULL,
      driver           VARCHAR(60)  NOT NULL,
      availability     VARCHAR(255) DEFAULT NULL,
      compliance       VARCHAR(500) DEFAULT NULL,
      cv_url           VARCHAR(500) DEFAULT NULL,
      cv_filename      VARCHAR(255) DEFAULT NULL,
      cover_letter     TEXT DEFAULT NULL,
      how_heard        VARCHAR(100) DEFAULT NULL,
      earliest_start   DATE DEFAULT NULL,
      status           VARCHAR(20)  NOT NULL DEFAULT 'new',
      admin_notes      TEXT DEFAULT NULL,
      created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at       TIMESTAMP NOT NULL DEFAULT NOW()
    )`
  },
  {
    name: 'impact_admin_users table',
    stmt: `CREATE TABLE IF NOT EXISTS impact_admin_users (
      id            SERIAL PRIMARY KEY,
      username      VARCHAR(100) NOT NULL UNIQUE,
      email         VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      full_name     VARCHAR(255) NOT NULL,
      role          VARCHAR(50)  NOT NULL DEFAULT 'admin',
      is_active     BOOLEAN NOT NULL DEFAULT TRUE,
      last_login    TIMESTAMP DEFAULT NULL,
      created_at    TIMESTAMP NOT NULL DEFAULT NOW()
    )`
  },
  {
    name: 'impact_users table',
    stmt: `CREATE TABLE IF NOT EXISTS impact_users (
      id            SERIAL PRIMARY KEY,
      first_name    VARCHAR(100) NOT NULL,
      last_name     VARCHAR(100) NOT NULL,
      email         VARCHAR(255) NOT NULL UNIQUE,
      phone         VARCHAR(50)  DEFAULT NULL,
      password_hash VARCHAR(255) NOT NULL,
      is_active     BOOLEAN NOT NULL DEFAULT TRUE,
      last_login    TIMESTAMP DEFAULT NULL,
      created_at    TIMESTAMP NOT NULL DEFAULT NOW()
    )`
  },
  {
    name: 'Seed jobs (skip if already exist)',
    stmt: `INSERT INTO impact_jobs (title,category,location,region,type,salary,pay_min,pay_max,hours,description,requirements,benefits,tags,is_featured,is_urgent,status,dbs_required,driver_preferred,closing_date,start_date)
    SELECT * FROM (VALUES
      ('Care Worker','Care Worker','Northampton, Northamptonshire','East Midlands','Full Time','£11.50 – £13.00 per hour',11.50,13.00,'37.5 hours per week','Join our compassionate team delivering high-quality personal care across Northampton. Full training provided.','A genuine passion for caring for people\nReliability and strong work ethic\nFull UK driving licence preferred','£11.50 – £13.00 per hour\nFull paid induction\nMileage allowance\nPension scheme','Home Care,DBS Required,Driver Preferred',TRUE,FALSE,'active','Enhanced DBS required',TRUE,DATE '2026-07-30','ASAP'),
      ('Senior Care Worker','Senior Care','Northampton, Northamptonshire','East Midlands','Full Time','£13.00 – £15.00 per hour',13.00,15.00,'37.5 hours per week','Lead a small team delivering exceptional person-centred care across Northampton.','Minimum 2 years care experience\nNVQ Level 3 preferred\nFull UK driving licence','£13.00 – £15.00 per hour\nTeam leader allowance\nPension scheme','Team Leader,NVQ Level 3,DBS Required',FALSE,TRUE,'active','Enhanced DBS required',TRUE,DATE '2026-07-15','ASAP'),
      ('Registered Nurse (RGN)','Nursing','Northampton, Northamptonshire','East Midlands','Full Time','£28.00 – £35.00 per hour',28.00,35.00,'37.5 hours per week','Qualified RGN required for specialist nursing care to complex-needs clients in their homes.','Valid NMC registration\nMinimum 2 years post-registration experience\nFull UK driving licence','£28.00 – £35.00 per hour\nMileage allowance\nCPD funding\nPension scheme','NMC Registered,Complex Care,Mileage Paid',TRUE,FALSE,'active','Enhanced DBS required',TRUE,DATE '2026-07-20','ASAP'),
      ('Support Worker','Support Worker','Northampton, Northamptonshire','East Midlands','Part Time','£10.90 – £12.50 per hour',10.90,12.50,'20 hours per week','Recruiting empathetic support workers to assist adults with learning disabilities.','Genuine interest in supporting people\nPatience and empathy\nEnhanced DBS required','£10.90 – £12.50 per hour\nFlexible working\nFull paid induction','Learning Disabilities,Flexible Hours',FALSE,FALSE,'active','Enhanced DBS required',FALSE,DATE '2026-07-25','ASAP'),
      ('Area Care Manager','Management','Northampton, Northamptonshire','East Midlands','Full Time','£30,000 – £38,000 per year',30000,38000,'40 hours per week','Strategic management role overseeing care delivery across Northampton.','Minimum 3 years care management\nSound CQC knowledge\nFull UK driving licence','£30,000 – £38,000 per year\nCompany car\nPerformance bonus','Management,CQC Knowledge',FALSE,FALSE,'active','Enhanced DBS required',TRUE,DATE '2026-07-30','ASAP'),
      ('Live-In Carer','Live-In Care','Nationwide (Various)','Nationwide','Full Time','£700 – £900 per week',700,900,'Live-in (2 weeks on / 2 weeks off)','Make a real difference living with and supporting a client in their own home.','Passion for one-to-one care\nCare experience preferred\nEnhanced DBS required','£700 – £900 per week\nAccommodation provided\nTravel costs covered','Live-In,Accommodation Provided,Nationwide',TRUE,TRUE,'active','Enhanced DBS required',FALSE,DATE '2026-08-01','ASAP'),
      ('Dementia Care Specialist','Specialist Care','Northampton, Northamptonshire','East Midlands','Full Time','£14.00 – £16.50 per hour',14.00,16.50,'37.5 hours per week','Specialist dementia experience required to support clients through every stage of their journey.','Minimum 2 years dementia experience\nDementia qualifications preferred\nFull UK driving licence','£14.00 – £16.50 per hour\nClinical supervision\nFunded training','Dementia Specialist,Full Training',FALSE,FALSE,'active','Enhanced DBS required',TRUE,DATE '2026-07-28','ASAP'),
      ('Night Care Worker','Care Worker','Northampton, Northamptonshire','East Midlands','Full Time','£13.00 – £14.50 per hour',13.00,14.50,'36 hours per week (nights)','Night care workers needed for overnight domiciliary visits across Northampton.','Care experience preferred\nOwn vehicle essential\nEnhanced DBS required','£13.00 – £14.50 per hour enhanced\nWeekend premium\nMileage paid','Night Shifts,Enhanced Rate,Driver Required',FALSE,FALSE,'draft','Enhanced DBS required',TRUE,DATE '2026-07-22','ASAP')
    ) AS v(title,category,location,region,type,salary,pay_min,pay_max,hours,description,requirements,benefits,tags,is_featured,is_urgent,status,dbs_required,driver_preferred,closing_date,start_date)
    WHERE NOT EXISTS (SELECT 1 FROM impact_jobs LIMIT 1)`
  },
];

console.log('Connecting to Neon...\n');
let ok = 0, failed = 0;
for (const { name, stmt } of steps) {
  try {
    await sql(stmt);
    console.log(`✓  ${name}`);
    ok++;
  } catch (err) {
    console.error(`✗  ${name}: ${err.message}`);
    failed++;
  }
}
console.log(`\n${ok} succeeded, ${failed} failed.`);
if (failed === 0) console.log('\n🎉  Database is ready!');
