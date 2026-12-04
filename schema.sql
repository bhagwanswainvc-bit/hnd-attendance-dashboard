CREATE TABLE IF NOT EXISTS employees (
  EmployeeID  TEXT PRIMARY KEY,
  FullName    TEXT NOT NULL,
  Designation TEXT,
  JoiningDate TEXT,
  Contact     TEXT,
  Email       TEXT,
  Password    TEXT,
  Status      TEXT DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS attendance (
  ID        INTEGER PRIMARY KEY AUTOINCREMENT,
  EmployeeID TEXT NOT NULL,
  Date      TEXT NOT NULL,
  Status    TEXT NOT NULL,
  MarkedAt  TEXT DEFAULT (datetime('now')),
  UNIQUE(EmployeeID, Date)
);

CREATE TABLE IF NOT EXISTS holidays (
  Date TEXT PRIMARY KEY,
  Name TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  Token     TEXT PRIMARY KEY,
  EmployeeID TEXT,
  Role      TEXT,
  ExpiresAt INTEGER
);

CREATE TABLE IF NOT EXISTS otp_store (
  Contact   TEXT PRIMARY KEY,
  OTP       TEXT,
  ExpiresAt INTEGER
);

INSERT OR REPLACE INTO employees (EmployeeID, FullName, Designation, JoiningDate, Contact, Email, Password, Status) VALUES
('HD8866','HND Logistics','Owner','2026-03-23','8866104315','hnd.logistics4315@gmail.com','fhf@123','Active'),
('PJ9313','Patil Jagruti','Hub Incharge','2026-03-23','9313671028','Patil.Jagruti@gmail.com','Patil@123','Active'),
('RK8983','Rayyan Khan','Office Staff','2026-03-23','8983636936','Rayyan@gmail.com','Rayyan@123','Active'),
('TB9023','Tanushree badgujar','Office Staff','2026-03-23','9023271074','Tanushree@gmail.com','Tanushree@123','Active'),
('JP9328','Jayshree patil','Office Staff','2026-03-23','9328425328','Jayshree@gmail.com','Jayshree@123','Active'),
('SK9313','Sohel Khan','Office Staff','2026-03-23','9313916051','Sohel.khan@gmail.com','Sohel@123','Active'),
('SS8488','shaikh sufiyana raza','Office Staff','2026-05-20','8488824902','hnd.logistics4315@gmail.com','Shaikh@123','Active'),
('HR8780','Harsh Rajput','Office Staff','2026-05-20','8780681225','hnd.logistics4315@gmail.com','Harsh@123','Active');
