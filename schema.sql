-- Drop tables if resetting
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS holidays;
DROP TABLE IF EXISTS employees;

-- Employees Table
CREATE TABLE employees (
    employee_id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    joining_date TEXT NOT NULL,
    contact TEXT NOT NULL,
    email TEXT NOT NULL,
    password TEXT NOT NULL
);

-- Attendance Table
CREATE TABLE attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    att_date TEXT NOT NULL,
    employee_id TEXT NOT NULL,
    status TEXT NOT NULL,
    UNIQUE(att_date, employee_id)
);

-- Holidays Table
CREATE TABLE holidays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hol_date TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL
);

-- Seed Employees Data
INSERT INTO employees (employee_id, full_name, designation, joining_date, contact, email, password) VALUES
('HD8866', 'HND Logistics', 'Owner', '23-03-2026', '8866104315', 'hnd.logistics4315@gmail.com', 'fhf@123'),
('PJ9313', 'Patil Jagruti', 'Hub Incharge', '23-03-2026', '9313671028', 'Patil.Jagruti@gmail.com', 'Patil@123'),
('RK8983', 'Rayyan Khan', 'Office Staff', '23-03-2026', '8983636936', 'Rayyan@gmail.com', 'Rayyan@123'),
('TB9023', 'Tanushree badgujar', 'Office Staff', '23-03-2026', '9023271074', 'Tanushree@gmail.com', 'Tanushree@123'),
('JP9328', 'Jayshree patil', 'Office Staff', '23-03-2026', '9328425328', 'Jayshree@gmail.com', 'Jayshree@123'),
('SK9313', 'Sohel Khan', 'Office Staff', '23-03-2026', '9313916051', 'Sohel.khan@gmail.com', 'Sohel@123'),
('SS8488', 'shaikh sufiyana raza', 'Office Staff', '20-05-2026', '8488824902', 'hnd.logistics4315@gmail.com', 'Shaikh@123'),
('HR8780', 'Harsh Rajput', 'Office Staff', '20-05-2026', '8780681225', 'hnd.logistics4315@gmail.com', 'Harsh@123');

-- Seed Sample Holidays
INSERT INTO holidays (hol_date, name) VALUES
('2026-01-26', 'Republic Day'),
('2026-08-15', 'Independence Day'),
('2026-10-02', 'Gandhi Jayanti'),
('2026-12-25', 'Christmas Day');
