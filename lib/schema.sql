-- Impact Healthcare — PostgreSQL Schema (Neon)
-- Run once via Neon console or psql

CREATE TABLE IF NOT EXISTS impact_jobs (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(255) NOT NULL,
  category      VARCHAR(100) NOT NULL,
  location      VARCHAR(255) NOT NULL,
  region        VARCHAR(100) NOT NULL,
  type          VARCHAR(50)  NOT NULL DEFAULT 'Full Time',
  salary        VARCHAR(120) NOT NULL,
  pay_min       DECIMAL(8,2) DEFAULT NULL,
  pay_max       DECIMAL(8,2) DEFAULT NULL,
  hours         VARCHAR(100) DEFAULT NULL,
  description   TEXT NOT NULL,
  full_description TEXT DEFAULT NULL,
  requirements  TEXT DEFAULT NULL,
  benefits      TEXT DEFAULT NULL,
  tags          VARCHAR(500) DEFAULT NULL,
  is_featured   BOOLEAN NOT NULL DEFAULT FALSE,
  is_urgent     BOOLEAN NOT NULL DEFAULT FALSE,
  status        VARCHAR(20)  NOT NULL DEFAULT 'draft',
  dbs_required  VARCHAR(150) DEFAULT 'Enhanced DBS required',
  driver_preferred BOOLEAN NOT NULL DEFAULT FALSE,
  closing_date  DATE DEFAULT NULL,
  start_date    VARCHAR(60)  DEFAULT 'ASAP',
  views         INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS impact_applications (
  id              SERIAL PRIMARY KEY,
  ref_number      VARCHAR(20) NOT NULL UNIQUE,
  job_id          INTEGER NOT NULL REFERENCES impact_jobs(id) ON DELETE CASCADE,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  email           VARCHAR(255) NOT NULL,
  phone           VARCHAR(50)  NOT NULL,
  postcode        VARCHAR(20)  NOT NULL,
  address         VARCHAR(500) DEFAULT NULL,
  right_to_work   VARCHAR(100) NOT NULL,
  ni_number       VARCHAR(20)  DEFAULT NULL,
  experience      VARCHAR(60)  NOT NULL,
  current_position VARCHAR(255) DEFAULT NULL,
  preferred_hours VARCHAR(100) NOT NULL,
  driver          VARCHAR(60)  NOT NULL,
  availability    VARCHAR(255) DEFAULT NULL,
  compliance      VARCHAR(500) DEFAULT NULL,
  cv_url          VARCHAR(500) DEFAULT NULL,
  cv_filename     VARCHAR(255) DEFAULT NULL,
  cover_letter    TEXT DEFAULT NULL,
  how_heard       VARCHAR(100) DEFAULT NULL,
  earliest_start  DATE DEFAULT NULL,
  status          VARCHAR(20)  NOT NULL DEFAULT 'new',
  admin_notes     TEXT DEFAULT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS impact_admin_users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(100) NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(255) NOT NULL,
  role          VARCHAR(50)  NOT NULL DEFAULT 'admin',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_login    TIMESTAMP DEFAULT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS impact_users (
  id            SERIAL PRIMARY KEY,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  phone         VARCHAR(50)  DEFAULT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_login    TIMESTAMP DEFAULT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Sample jobs (8 listings)
INSERT INTO impact_jobs (title,category,location,region,type,salary,pay_min,pay_max,hours,description,full_description,requirements,benefits,tags,is_featured,is_urgent,status,dbs_required,driver_preferred,closing_date,start_date) VALUES
('Care Worker','Care Worker','Northampton, Northamptonshire','East Midlands','Full Time','£11.50 – £13.00 per hour',11.50,13.00,'37.5 hours per week','Join our compassionate team delivering high-quality personal care and support to clients in their own homes across Northampton. Full training and ongoing support provided.','We are looking for a kind, compassionate Care Worker to join our growing team in Northampton.','A genuine passion for caring for people
Excellent communication skills
Reliability and a strong work ethic
Willingness to undertake a full DBS check
Full UK driving licence preferred','£11.50 – £13.00 per hour
Full paid induction training
Mileage allowance between calls
NVQ funding available
Company pension scheme','Home Care,DBS Required,Driver Preferred',TRUE,FALSE,'active','Enhanced DBS required',TRUE,'2026-07-30','ASAP'),
('Senior Care Worker','Senior Care','Northampton, Northamptonshire','East Midlands','Full Time','£13.00 – £15.00 per hour',13.00,15.00,'37.5 hours per week','An experienced Senior Care Worker is needed to lead a small team delivering exceptional person-centred care.','Lead a small team of carers and ensure exceptional person-centred care across Northampton.','Minimum 2 years experience in a care setting
NVQ Level 3 preferred
Enhanced DBS required
Full UK driving licence','£13.00 – £15.00 per hour
Team leader allowance
Pension scheme
CPD support','Team Leader,NVQ Level 3,DBS Required',FALSE,TRUE,'active','Enhanced DBS required',TRUE,'2026-07-15','ASAP'),
('Registered Nurse (RGN)','Nursing','Northampton, Northamptonshire','East Midlands','Full Time','£28.00 – £35.00 per hour',28.00,35.00,'37.5 hours per week','Qualified RGN required to provide specialist nursing care to complex-needs clients in their own homes. NMC registration essential.','Deliver specialist clinical care to clients with complex needs in their own homes.','Valid NMC registration
Minimum 2 years post-registration experience
Community nursing experience preferred
Full UK driving licence','£28.00 – £35.00 per hour
Mileage allowance
CPD funding
Pension scheme','NMC Registered,Complex Care,Mileage Paid',TRUE,FALSE,'active','Enhanced DBS required',TRUE,'2026-07-20','ASAP'),
('Support Worker – Learning Disabilities','Support Worker','Northampton, Northamptonshire','East Midlands','Part Time','£10.90 – £12.50 per hour',10.90,12.50,'20 hours per week','We are recruiting empathetic support workers to assist adults with learning disabilities to live independently.','Support adults with learning disabilities in living independently and engaging with their communities.','Genuine interest in supporting people with learning disabilities
Patience and empathy
Flexible hours including evenings and weekends
Enhanced DBS required','£10.90 – £12.50 per hour
Flexible working
Full paid induction
Pension scheme','Learning Disabilities,Flexible Hours,No Experience Needed',FALSE,FALSE,'active','Enhanced DBS required',FALSE,'2026-07-25','ASAP'),
('Area Care Manager','Management','Northampton, Northamptonshire','East Midlands','Full Time','£30,000 – £38,000 per year',30000,38000,'40 hours per week','A strategic management role overseeing care delivery across Northampton. Manage a team of senior carers.','Oversee quality and delivery of home care services across the Northampton area.','Minimum 3 years in care management
Sound CQC knowledge
Full UK driving licence essential
NVQ Level 5 preferred','£30,000 – £38,000 per year
Company car or allowance
Performance bonus
25 days annual leave','Management,CQC Knowledge,Full Driving Licence',FALSE,FALSE,'active','Enhanced DBS required',TRUE,'2026-07-30','ASAP'),
('Live-In Carer','Live-In Care','Nationwide (Various)','Nationwide','Full Time','£700 – £900 per week',700,900,'Live-in (2 weeks on / 2 weeks off)','Make a real difference by living with and supporting a client in their own home. Opportunities across England.','Live in the client''s home and provide continuous personalised care and support.','A genuine passion for one-to-one care
Experience in a care setting preferred
Ability to cook and support with household tasks
Enhanced DBS required
Full UK driving licence preferred','£700 – £900 per week
Accommodation and meals provided
Travel costs covered
Pension scheme','Live-In,Accommodation Provided,Nationwide',TRUE,TRUE,'active','Enhanced DBS required',FALSE,'2026-08-01','ASAP'),
('Dementia Care Specialist','Specialist Care','Northampton, Northamptonshire','East Midlands','Full Time','£14.00 – £16.50 per hour',14.00,16.50,'37.5 hours per week','Specialist dementia experience required to support clients and families through every stage of the dementia journey.','Provide outstanding care to clients living with dementia and guidance to their families.','Minimum 2 years dementia care experience
Dementia-specific qualifications preferred
Enhanced DBS required
Full UK driving licence preferred','£14.00 – £16.50 per hour
Regular clinical supervision
Funded dementia training
Pension scheme','Dementia Specialist,Full Training,DBS Required',FALSE,FALSE,'active','Enhanced DBS required',TRUE,'2026-07-28','ASAP'),
('Night Care Worker','Care Worker','Northampton, Northamptonshire','East Midlands','Full Time','£13.00 – £14.50 per hour',13.00,14.50,'36 hours per week (nights)','Night care workers needed for overnight domiciliary visits across Northampton. Enhanced rates for nights.','Carry out overnight domiciliary visits to clients across Northampton.','Previous care experience preferred
Full UK driving licence and own vehicle essential
Enhanced DBS required
Ability to work regular night rota','£13.00 – £14.50 per hour (enhanced night rate)
Weekend premium pay
Full paid induction
Mileage paid between calls','Night Shifts,Enhanced Rate,Driver Required',FALSE,FALSE,'draft','Enhanced DBS required',TRUE,'2026-07-22','ASAP');
