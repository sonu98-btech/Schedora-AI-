import { prisma } from "../src/lib/prisma";
import { hash } from "bcryptjs";

const RESET = process.argv.includes("--reset") || process.env.DEMO_RESET === "1";
const DEMO_PASSWORD = process.env.DEMO_ACCOUNT_PASSWORD || "";
if (DEMO_PASSWORD.length < 12) throw new Error("Set DEMO_ACCOUNT_PASSWORD to at least 12 characters before seeding.");

const sessionNames = [
  ["2024–2025 Even Semester", "2025-01-01", "2025-06-30"],
  ["2025–2026 Odd Semester", "2025-08-01", "2025-12-31"],
  ["2025–2026 Even Semester", "2026-01-01", "2026-06-30"],
  ["2026–2027 Odd Semester", "2026-08-01", "2026-12-31"],
  ["2026–2027 Even Semester", "2027-01-01", "2027-06-30"],
] as const;
const currentSession = "2026–2027 Odd Semester";

const departments: [string, string][] = [
  ["Computer Science", "CSE"], ["Information Technology", "IT"], ["Artificial Intelligence and Machine Learning", "AIML"],
  ["Internet of Things", "IOT"], ["Data Science", "DS"], ["Electronics and Communication Engineering", "ECE"],
  ["Mechanical Engineering", "ME"], ["Civil Engineering", "CE"], ["Management Studies", "MGMT"],
  ["Applied Sciences", "AS"], ["Humanities and Social Sciences", "HSS"], ["Diploma Engineering", "DIP"],
];

const programs: [string, string, string, number][] = [
  ["B.Tech Computer Science", "BTECH-CSE", "CSE", 8], ["B.Tech Information Technology", "BTECH-IT", "IT", 8],
  ["B.Tech Artificial Intelligence and Machine Learning", "BTECH-AIML", "AIML", 8],
  ["B.Tech Internet of Things", "BTECH-IOT", "IOT", 8], ["B.Tech Data Science", "BTECH-DS", "DS", 8],
  ["B.Tech Electronics and Communication", "BTECH-ECE", "ECE", 8], ["B.Tech Mechanical Engineering", "BTECH-ME", "ME", 8],
  ["B.Tech Civil Engineering", "BTECH-CE", "CE", 8], ["Bachelor of Business Administration", "BBA", "MGMT", 6],
  ["Master of Business Administration", "MBA", "MGMT", 4], ["Bachelor of Computer Applications", "BCA", "CSE", 6],
  ["Diploma in Computer Science", "DIP-CSE", "DIP", 6],
];

const sections: [string, number, string, string][] = [
  ["BTECH-CSE", 1, "A", "2026"], ["BTECH-CSE", 1, "B", "2026"], ["BTECH-CSE", 3, "A", "2025"], ["BTECH-CSE", 3, "B", "2025"],
  ["BTECH-CSE", 5, "A", "2024"], ["BTECH-CSE", 5, "B", "2024"], ["BTECH-CSE", 7, "A", "2023"], ["BTECH-CSE", 7, "B", "2023"],
  ["BTECH-IT", 3, "A", "2025"], ["BTECH-IT", 5, "A", "2024"], ["BTECH-IT", 7, "A", "2023"],
  ["BTECH-AIML", 3, "A", "2025"], ["BTECH-AIML", 5, "A", "2024"], ["BTECH-AIML", 7, "A", "2023"],
  ["BTECH-IOT", 5, "A", "2024"], ["BTECH-IOT", 7, "A", "2023"], ["BTECH-DS", 5, "A", "2024"], ["BTECH-DS", 7, "A", "2023"],
  ["BTECH-ECE", 5, "A", "2024"], ["BTECH-ECE", 7, "A", "2023"], ["BTECH-ME", 5, "A", "2024"], ["BTECH-CE", 5, "A", "2024"],
  ["BBA", 3, "A", "2025"], ["BBA", 5, "A", "2024"], ["MBA", 1, "A", "2026"], ["MBA", 3, "A", "2025"],
  ["BCA", 3, "A", "2025"], ["BCA", 5, "A", "2024"], ["DIP-CSE", 3, "A", "2025"], ["DIP-CSE", 5, "A", "2024"],
];

type SubjectSeed = [string, string, string, number, string];
const subjects: SubjectSeed[] = [
  ["BTCS-DBMS", "Database Management Systems", "CORE", 4, "CSE"], ["BTCS-DSA", "Data Structures and Algorithms", "CORE", 4, "CSE"],
  ["BTCS-OS", "Operating Systems", "CORE", 3, "CSE"], ["BTCS-CN", "Computer Networks", "CORE", 3, "CSE"],
  ["BTCS-COA", "Computer Organization and Architecture", "CORE", 3, "CSE"], ["BTCS-DM", "Discrete Mathematics", "CORE", 3, "CSE"],
  ["BTCS-SE", "Software Engineering", "CORE", 3, "CSE"], ["BTCS-CD", "Compiler Design", "CORE", 3, "CSE"],
  ["BTCS-FLAT", "Formal Languages and Automata Theory", "CORE", 3, "CSE"], ["BTCS-OOP", "Object-Oriented Programming", "CORE", 3, "CSE"],
  ["BTCS-WT", "Web Technologies", "CORE", 3, "CSE"], ["BTCS-AI", "Artificial Intelligence", "CORE", 3, "CSE"],
  ["BTCS-MATH", "Engineering Mathematics", "CORE", 4, "CSE"], ["BTCS-PROJ", "Major Project", "PRACTICAL", 6, "CSE"],
  ["BTCS-SE-LAB", "Software Engineering Lab", "PRACTICAL", 2, "CSE"],
  ["PE-CSE-101", "Blockchain Technologies", "ELECTIVE", 3, "CSE"], ["PE-CSE-102", "Cloud Computing", "ELECTIVE", 3, "CSE"],
  ["PE-CSE-103", "Mobile Communication and Networks", "ELECTIVE", 3, "CSE"], ["PE-CSE-104", "Cyber Security", "ELECTIVE", 3, "CSE"],
  ["PE-CSE-105", "Machine Learning", "ELECTIVE", 3, "CSE"], ["PE-CSE-106", "Software Testing", "ELECTIVE", 3, "CSE"],
  ["PE-CSE-107", "Natural Language Processing", "ELECTIVE", 3, "CSE"], ["PE-CSE-108", "Advanced Web Development", "ELECTIVE", 3, "CSE"],
  ["PE-CSE-109", "Enterprise Resource Planning", "ELECTIVE", 3, "CSE"], ["PE-CSE-110", "Distributed Computing", "ELECTIVE", 3, "CSE"],
  ["AIML-101", "Introduction to Artificial Intelligence", "CORE", 3, "AIML"], ["AIML-102", "Machine Learning Fundamentals", "CORE", 4, "AIML"],
  ["AIML-103", "Deep Learning", "CORE", 3, "AIML"], ["AIML-104", "Neural Networks", "CORE", 3, "AIML"],
  ["AIML-105", "Computer Vision", "ELECTIVE", 3, "AIML"], ["AIML-106", "Generative AI", "ELECTIVE", 3, "AIML"],
  ["AIML-107", "Reinforcement Learning", "ELECTIVE", 3, "AIML"], ["AIML-LAB-101", "Machine Learning Laboratory", "PRACTICAL", 2, "AIML"],
  ["AIML-LAB-102", "Deep Learning Laboratory", "PRACTICAL", 2, "AIML"],
  ["IT-101", "Information Security", "CORE", 3, "IT"], ["IT-102", "Web Technologies", "CORE", 3, "IT"],
  ["IT-103", "Network Administration", "CORE", 3, "IT"], ["IT-104", "IT Infrastructure Management", "CORE", 3, "IT"],
  ["IT-105", "Digital Forensics", "ELECTIVE", 3, "IT"], ["IT-106", "DevOps Fundamentals", "ELECTIVE", 3, "IT"],
  ["IT-LAB-101", "Web Technologies Laboratory", "PRACTICAL", 2, "IT"],
  ["DS-101", "Data Analytics Using R", "CORE", 3, "DS"], ["DS-102", "Data Mining and Data Warehousing", "CORE", 3, "DS"],
  ["DS-103", "Big Data Analytics", "CORE", 3, "DS"], ["DS-104", "Data Visualization", "ELECTIVE", 3, "DS"],
  ["DS-105", "Business Analytics", "ELECTIVE", 3, "DS"], ["DS-LAB-101", "Data Analytics Laboratory", "PRACTICAL", 2, "DS"],
  ["IOT-101", "Internet of Things Fundamentals", "CORE", 3, "IOT"], ["IOT-102", "Embedded Systems", "CORE", 3, "IOT"],
  ["IOT-103", "Sensor Networks", "CORE", 3, "IOT"], ["IOT-104", "Smart Home Automation", "ELECTIVE", 3, "IOT"],
  ["IOT-105", "Industrial Internet of Things", "ELECTIVE", 3, "IOT"], ["IOT-LAB-101", "Internet of Things Laboratory", "PRACTICAL", 2, "IOT"],
  ["MGMT-101", "Principles of Management", "CORE", 3, "MGMT"], ["MGMT-102", "Financial Accounting", "CORE", 3, "MGMT"],
  ["MGMT-103", "Human Resource Management", "CORE", 3, "MGMT"], ["MGMT-104", "Business Economics", "CORE", 3, "MGMT"],
  ["MGMT-105", "Marketing Management", "CORE", 3, "MGMT"], ["MGMT-106", "International Business", "ELECTIVE", 3, "MGMT"],
  ["MGMT-107", "Operations Management", "ELECTIVE", 3, "MGMT"],
  ["ECE-101", "Digital Electronics", "CORE", 3, "ECE"], ["ECE-102", "Communication Systems", "CORE", 3, "ECE"],
  ["ECE-103", "VLSI Design", "ELECTIVE", 3, "ECE"], ["ECE-LAB-101", "Digital Electronics Lab", "PRACTICAL", 2, "ECE"],
  ["ME-101", "Thermodynamics", "CORE", 3, "ME"], ["ME-102", "Manufacturing Technology", "CORE", 3, "ME"],
  ["ME-103", "Robotics and Automation", "ELECTIVE", 3, "ME"], ["ME-LAB-101", "Manufacturing Laboratory", "PRACTICAL", 2, "ME"],
  ["CE-101", "Structural Engineering", "CORE", 3, "CE"], ["CE-102", "Construction Technology", "CORE", 3, "CE"],
  ["CE-103", "Sustainable Construction", "ELECTIVE", 3, "CE"], ["CE-LAB-101", "Civil Engineering Laboratory", "PRACTICAL", 2, "CE"],
  ["DIP-101", "Data Structures", "CORE", 3, "DIP"], ["DIP-102", "Computer Architecture", "CORE", 3, "DIP"],
  ["DIP-103", "Object-Oriented Programming Using Java", "CORE", 3, "DIP"], ["DIP-104", "Computer Network and Security", "CORE", 3, "DIP"],
  ["DIP-105", "Python Programming", "ELECTIVE", 3, "DIP"], ["DIP-LAB-101", "Data Structures Laboratory", "PRACTICAL", 2, "DIP"],
  ["DIP-LAB-102", "Java Programming Laboratory", "PRACTICAL", 2, "DIP"],
  ["CSE-LAB-101", "Database Management Systems Lab", "PRACTICAL", 2, "CSE"], ["CSE-LAB-102", "Data Structures Lab", "PRACTICAL", 2, "CSE"],
  ["CSE-LAB-103", "Operating Systems Lab", "PRACTICAL", 2, "CSE"], ["CSE-LAB-104", "Computer Networks Lab", "PRACTICAL", 2, "CSE"],
  ["CSE-LAB-105", "Artificial Intelligence Lab", "PRACTICAL", 2, "CSE"], ["CSE-LAB-106", "Web Development Lab", "PRACTICAL", 2, "CSE"],
  ["CSE-LAB-107", "Cloud Computing Lab", "PRACTICAL", 2, "CSE"], ["CSE-LAB-108", "Blockchain Technologies Lab", "PRACTICAL", 2, "CSE"],
  ["CSE-LAB-109", "Cyber Security Lab", "PRACTICAL", 2, "CSE"], ["CSE-LAB-110", "Design and Analysis of Algorithms Lab", "PRACTICAL", 2, "CSE"],
  ["MDC-101", "Digital Marketing", "MULTIDISCIPLINARY", 3, "MGMT"], ["MDC-102", "Entrepreneurship and Startup Management", "MULTIDISCIPLINARY", 3, "MGMT"],
  ["MDC-103", "Financial Literacy", "MULTIDISCIPLINARY", 2, "MGMT"], ["MDC-104", "Business Communication", "MULTIDISCIPLINARY", 2, "MGMT"],
  ["MDC-105", "E-Commerce Management", "MULTIDISCIPLINARY", 3, "MGMT"], ["MDC-106", "Introduction to Programming", "MULTIDISCIPLINARY", 3, "CSE"],
  ["MDC-107", "Web Development Fundamentals", "MULTIDISCIPLINARY", 3, "CSE"], ["MDC-108", "Cyber Security Awareness", "MULTIDISCIPLINARY", 2, "CSE"],
  ["MDC-109", "Artificial Intelligence for Everyone", "MULTIDISCIPLINARY", 3, "AIML"], ["MDC-110", "Generative AI Fundamentals", "MULTIDISCIPLINARY", 3, "AIML"],
  ["MDC-111", "Data Analytics for Business", "MULTIDISCIPLINARY", 3, "DS"], ["MDC-112", "Data Visualization Fundamentals", "MULTIDISCIPLINARY", 3, "DS"],
  ["MDC-113", "Introduction to Psychology", "MULTIDISCIPLINARY", 3, "HSS"], ["MDC-114", "Professional Communication Skills", "MULTIDISCIPLINARY", 2, "HSS"],
  ["MDC-115", "Universal Human Values", "MULTIDISCIPLINARY", 2, "HSS"], ["MDC-116", "Environmental Studies", "MULTIDISCIPLINARY", 2, "AS"],
  ["MDC-117", "Sustainable Development", "MULTIDISCIPLINARY", 2, "AS"], ["MDC-118", "Wireless Communication Fundamentals", "MULTIDISCIPLINARY", 3, "ECE"],
  ["MDC-119", "Robotics for Beginners", "MULTIDISCIPLINARY", 3, "ME"], ["MDC-120", "Green Buildings and Sustainability", "MULTIDISCIPLINARY", 3, "CE"],
  ["MDC-121", "Smart Devices and IoT", "MULTIDISCIPLINARY", 3, "IOT"],
];

const creditRules: [string, number, number][] = [
  ["BTECH-CSE", 18, 26], ["BTECH-IT", 18, 26], ["BTECH-AIML", 18, 26], ["BTECH-IOT", 18, 26],
  ["BTECH-DS", 18, 26], ["BTECH-ECE", 18, 26], ["BTECH-ME", 18, 26], ["BTECH-CE", 18, 26],
  ["BBA", 16, 24], ["MBA", 18, 26], ["BCA", 16, 24], ["DIP-CSE", 16, 24],
];

const sourceFaculty: [string, string][] = [
  ["JP", "Er. Jai Parkash"], ["KK", "Ms. Kuljot Kaur"], ["RD", "Er. Rashid Rafique Shah"], ["KS", "Er. Kuldeep Sharma"],
  ["AA", "Dr. Ajaz Ahmad"], ["BS", "Ms. Bhawna Sharma"], ["HK", "Er. Harjinder Kaur"], ["NS", "Er. Nipun Sharma"],
  ["MK", "Er. Mandeep Kaur"], ["MPK", "Er. Manpreet Kaur"], ["KB", "Ms. Kehkesha Bano"], ["HS", "Dr. Honey Sharma"],
  ["AS", "Dr. Amandeep Singh"], ["AJ", "Er. Ashu Jaggi"], ["RC", "Ms. Rincy Dhiman"], ["PR", "Er. Priyanka Rani"],
];

const classroomIds = ["B-202", "B-210", "B-301", "B-302", "B-303", "B-304", "B-305", "B-310", "B-402", "B-403", "B-404", "B-405", "B-411"];
const laboratoryIds = ["A-110 Lab", "A-217 D-Link Lab", "B-311 Lab-1", "B-311 Lab-2", "B-311 Lab-3", "B-311 Lab-4", "B-410 Lab-5", "B-410 Lab-6"];
const periods = [["09:00", "09:55"], ["09:55", "10:50"], ["10:50", "11:45"], ["11:45", "12:40"], ["12:40", "13:35"], ["13:35", "14:30"], ["14:30", "15:25"], ["15:25", "16:20"]] as const;

const groupOne = ["PE-CSE-101", "PE-CSE-102", "PE-CSE-104"];
const groupTwo = ["PE-CSE-103", "PE-CSE-105", "PE-CSE-109"];
const groupThree = ["MDC-101", "MDC-102", "MDC-113", "MDC-111"];

type Counts = Record<string, number>;
const counts: Counts = {};
function count(key: string, amount = 1) { counts[key] = (counts[key] || 0) + amount; }

async function resetDemo(institutionId: string) {
  await prisma.timetableEntry.deleteMany();
  await prisma.timetable.deleteMany();
  await prisma.generationJob.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.facultyAvailability.deleteMany();
  await prisma.facultyAllocation.deleteMany();
  await prisma.offeringEligibility.deleteMany();
  await prisma.courseOffering.deleteMany();
  await prisma.student.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.creditRule.deleteMany();
  await prisma.user.deleteMany({ where: { institutionId, role: { not: "ADMIN" } } });
  await prisma.section.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.program.deleteMany();
  await prisma.department.deleteMany();
  await prisma.room.deleteMany({ where: { institutionId, number: { notIn: [...classroomIds, ...laboratoryIds] } } });
  await prisma.academicSession.deleteMany({ where: { institutionId, name: { notIn: sessionNames.map(item => item[0]) } } });
  count("reset", 1);
}

async function main() {
  const existingInstitution = await prisma.institution.findFirst({ orderBy: { createdAt: "asc" } });
  const institution = existingInstitution
    ? await prisma.institution.update({ where: { id: existingInstitution.id }, data: { name: "Gulzar Group of Institutes", code: "GGI", address: "Khanna, Ludhiana, Punjab, India", timezone: "Asia/Kolkata" } })
    : await prisma.institution.create({ data: { name: "Gulzar Group of Institutes", code: "GGI", address: "Khanna, Ludhiana, Punjab, India", timezone: "Asia/Kolkata" } });
  if (RESET) await resetDemo(institution.id);

  const adminEmail = "director@ggi.com";
  const admin = await prisma.user.findFirst({ where: { institutionId: institution.id, role: "ADMIN" }, orderBy: { createdAt: "asc" } });
  if (!admin) throw new Error("Existing administrator not found; seed requires the configured admin account.");

  const sessions: Record<string, string> = {};
  for (const [name, start, end] of sessionNames) {
    const existing = await prisma.academicSession.findFirst({ where: { institutionId: institution.id, name } });
    const record = existing
      ? await prisma.academicSession.update({ where: { id: existing.id }, data: { startDate: new Date(`${start}T00:00:00Z`), endDate: new Date(`${end}T00:00:00Z`), active: name === currentSession } })
      : await prisma.academicSession.create({ data: { institutionId: institution.id, name, startDate: new Date(`${start}T00:00:00Z`), endDate: new Date(`${end}T00:00:00Z`), active: name === currentSession } });
    sessions[name] = record.id;
  }
  const sessionId = sessions[currentSession];
  count("sessions", sessionNames.length);

  const departmentIds: Record<string, string> = {};
  for (const [name, code] of departments) {
    const record = await prisma.department.upsert({ where: { institutionId_code: { institutionId: institution.id, code } }, create: { institutionId: institution.id, name, code }, update: { name } });
    departmentIds[code] = record.id;
  }
  count("departments", departments.length);

  const programIds: Record<string, string> = {};
  for (const [name, code, departmentCode, totalSemesters] of programs) {
    const record = await prisma.program.upsert({ where: { departmentId_code: { departmentId: departmentIds[departmentCode], code } }, create: { departmentId: departmentIds[departmentCode], name, code, totalSemesters }, update: { name, totalSemesters } });
    programIds[code] = record.id;
  }
  count("programs", programs.length);

  const sectionIds: Record<string, string> = {};
  for (const [programCode, semesterNumber, name, batch] of sections) {
    const key = `${programCode}-${semesterNumber}-${name}-${batch}`;
    const record = await prisma.section.upsert({
      where: { programId_semesterNumber_name_batch: { programId: programIds[programCode], semesterNumber, name, batch } },
      create: { programId: programIds[programCode], semesterNumber, name, batch },
      update: {},
    });
    sectionIds[key] = record.id;
  }
  count("sections", sections.length);

  const subjectIds: Record<string, string> = {};
  for (const [code, name, category, credits, departmentCode] of subjects) {
    const record = await prisma.subject.upsert({ where: { code }, create: { code, name, category, credits, departmentId: departmentIds[departmentCode] }, update: { name, category, credits, departmentId: departmentIds[departmentCode] } });
    subjectIds[code] = record.id;
  }
  count("subjects", subjects.length);

  for (const [programCode, minimumCredits, maximumCredits] of creditRules) {
    await prisma.creditRule.upsert({
      where: { programId_sessionId: { programId: programIds[programCode], sessionId } },
      create: { programId: programIds[programCode], sessionId, minimumCredits, maximumCredits },
      update: { minimumCredits, maximumCredits },
    });
  }
  count("creditRules", creditRules.length);

  const roomIds: Record<string, string> = {};
  for (const identifier of [...classroomIds, ...laboratoryIds]) {
    const laboratory = identifier.toLowerCase().includes("lab");
    const building = `Block ${identifier.split("-")[0]}`;
    const capacity = laboratory ? 30 : ["B-202", "B-301"].includes(identifier) ? 80 : 60;
    const record = await prisma.room.upsert({
      where: { institutionId_building_number: { institutionId: institution.id, building, number: identifier } },
      create: { institutionId: institution.id, building, number: identifier, type: laboratory ? "LABORATORY" : "CLASSROOM", capacity },
      update: { type: laboratory ? "LABORATORY" : "CLASSROOM", capacity },
    });
    roomIds[identifier] = record.id;
  }
  count("rooms", classroomIds.length + laboratoryIds.length);

  for (const [dayIndex, [start, end]] of periods.entries()) {
    for (let day = 1; day <= 5; day += 1) {
      const existing = await prisma.timeSlot.findFirst({ where: { sessionId, sectionId: null, day, period: dayIndex + 1 } });
      if (existing) await prisma.timeSlot.update({ where: { id: existing.id }, data: { start, end, isBreak: false } });
      else await prisma.timeSlot.create({ data: { sessionId, sectionId: null, day, period: dayIndex + 1, start, end, isBreak: false } });
    }
  }
  count("timeSlots", periods.length * 5);
  const breakPeriod = (key: string) => key.endsWith("-B-2023-B") || key.endsWith("-BBA-5-A-2024") ? 6 : 5;
  for (const [key, sectionId] of Object.entries(sectionIds)) {
    const target = breakPeriod(key);
    for (let day = 1; day <= 5; day += 1) {
      const [start, end] = periods[target - 1];
      const existing = await prisma.timeSlot.findFirst({ where: { sessionId, sectionId, day, period: target } });
      if (existing) await prisma.timeSlot.update({ where: { id: existing.id }, data: { start, end, isBreak: true } });
      else await prisma.timeSlot.create({ data: { sessionId, sectionId, day, period: target, start, end, isBreak: true } });
      await prisma.timeSlot.updateMany({ where: { sessionId, sectionId, day, period: { not: target } }, data: { isBreak: false } });
    }
  }
  count("breakSlots", Object.keys(sectionIds).length * 5);

  const facultyIds: Record<string, string> = {};
  for (const [code, name] of sourceFaculty) {
    const loginId = `faculty-${code.toLowerCase()}`;
    const email = `${code.toLowerCase()}@faculty.ggi.demo`;
    let user = await prisma.user.findFirst({ where: { OR: [{ email }, { loginId }] } });
    if (!user) user = await prisma.user.create({ data: { institutionId: institution.id, name, email, loginId, role: "FACULTY", passwordHash: await hash(crypto.randomUUID(), 12), departmentId: departmentIds.CSE } });
    const faculty = await prisma.faculty.upsert({ where: { userId: user.id }, create: { userId: user.id, departmentId: departmentIds.CSE, employeeId: `GGI-F-${code}`, designation: `Historical source mapping: ${code}` }, update: {} });
    facultyIds[code] = faculty.id;
  }
  count("faculty", sourceFaculty.length);

  const passwordHash = await hash(DEMO_PASSWORD, 12);
  async function demoUser(email: string, loginId: string, name: string, role: "ADMIN" | "HOD" | "FACULTY", departmentId?: string) {
    let user = await prisma.user.findFirst({ where: { OR: [{ email }, { loginId }] } });
    if (!user) user = await prisma.user.create({ data: { institutionId: institution.id, email, loginId, name, role, departmentId, passwordHash } });
    else await prisma.user.update({ where: { id: user.id }, data: { role, departmentId: departmentId || null, active: true, passwordHash } });
    return user;
  }
  const demoAccounts: string[] = [];
  const demoAdmin = await demoUser("demo.admin@ggi.demo", "demo.admin", "Demo Administrator", "ADMIN");
  demoAccounts.push(demoAdmin.loginId);
  for (const [code, label] of [["CSE", "Computer Science"], ["MGMT", "Management Studies"], ["AIML", "Artificial Intelligence and Machine Learning"]]) {
    const user = await demoUser(`demo.hod.${code.toLowerCase()}@ggi.demo`, `demo.hod.${code.toLowerCase()}`, `Demo HOD ${label}`, "HOD", departmentIds[code]);
    demoAccounts.push(user.loginId);
  }
  const demoFacultyUser = await demoUser("demo.faculty@ggi.demo", "demo.faculty", "Er. Demo Faculty", "FACULTY", departmentIds.CSE);
  const demoFaculty = await prisma.faculty.upsert({ where: { userId: demoFacultyUser.id }, create: { userId: demoFacultyUser.id, departmentId: departmentIds.CSE, employeeId: "GGI-DEMO-FACULTY", designation: "Demonstration faculty profile" }, update: {} });
  demoAccounts.push(demoFacultyUser.loginId);
  count("demoAccounts", 8);

  const studentPlans: { programCode: string; semester: number; section: string; batch: string; prefix: string; total: number }[] = [
    { programCode: "BTECH-CSE", semester: 7, section: "A", batch: "2023", prefix: "DEMO-CSE", total: 30 },
    { programCode: "BTECH-CSE", semester: 7, section: "B", batch: "2023", prefix: "DEMO-CSE-B", total: 30 },
    { programCode: "BTECH-AIML", semester: 7, section: "A", batch: "2023", prefix: "DEMO-AIML", total: 20 },
    { programCode: "BTECH-IT", semester: 7, section: "A", batch: "2023", prefix: "DEMO-IT", total: 20 },
    { programCode: "BTECH-DS", semester: 7, section: "A", batch: "2023", prefix: "DEMO-DS", total: 20 },
    { programCode: "BBA", semester: 5, section: "A", batch: "2024", prefix: "DEMO-BBA", total: 25 },
  ];
  const studentIdsBySection: Record<string, string[]> = {};
  const chosenByStudent: Record<string, { one: string; two: string; mdc: string }> = {};
  for (const plan of studentPlans) {
    const sectionKey = `${plan.programCode}-${plan.semester}-${plan.section}-${plan.batch}`;
    const sectionRecordId = sectionIds[sectionKey];
    studentIdsBySection[sectionKey] = [];
    for (let index = 1; index <= plan.total; index += 1) {
      const rollNumber = `${plan.prefix}-${String(index).padStart(3, "0")}`;
      let user = await prisma.user.findFirst({ where: { OR: [{ loginId: rollNumber }, { email: `${rollNumber.toLowerCase()}@student.ggi.demo` }] } });
      if (!user) user = await prisma.user.create({ data: { institutionId: institution.id, name: `Demo Student ${rollNumber}`, email: `${rollNumber.toLowerCase()}@student.ggi.demo`, loginId: rollNumber, role: "STUDENT", departmentId: programIds[plan.programCode] ? departmentIds[programs.find(p => p[1] === plan.programCode)![2]] : null, passwordHash } });
      const student = await prisma.student.upsert({ where: { userId: user.id }, create: { userId: user.id, departmentId: departmentIds[programs.find(p => p[1] === plan.programCode)![2]], programId: programIds[plan.programCode], sectionId: sectionRecordId, rollNumber }, update: { programId: programIds[plan.programCode], sectionId: sectionRecordId } });
      studentIdsBySection[sectionKey].push(student.id);
      if (plan.programCode === "BTECH-CSE" && plan.section === "A") {
        const one = groupOne[(index - 1) % groupOne.length];
        const two = groupTwo[(index - 1) % groupTwo.length];
        const mdc = groupThree[(index - 1) % groupThree.length];
        chosenByStudent[student.id] = { one, two, mdc };
      }
      if (plan.prefix === "DEMO-CSE" && index <= 2) demoAccounts.push(rollNumber);
      if (plan.prefix === "DEMO-BBA" && index === 1) demoAccounts.push(rollNumber);
    }
  }
  count("students", studentPlans.reduce((sum, plan) => sum + plan.total, 0));

  const facultyCycle = [...sourceFaculty.map(item => item[0]), "DEMO"];
  let facultyPointer = 0;
  function nextFaculty() { const code = facultyCycle[facultyPointer % facultyCycle.length]; facultyPointer += 1; return code === "DEMO" ? demoFaculty.id : facultyIds[code]; }

  async function createOffering(options: {
    subjectCode: string; sectionKey?: string; weeklySessions: number; durationMinutes: number;
    roomType: string; registrationOpen: boolean; studentIds: string[]; eligibility?: { programCode: string; min?: number; max?: number }[];
  }) {
    const subject = await prisma.subject.findUniqueOrThrow({ where: { code: options.subjectCode } });
    const sectionId = options.sectionKey ? sectionIds[options.sectionKey] : null;
    const legacyProgram = options.eligibility?.length === 1 ? options.eligibility[0].programCode : undefined;
    const capacity = Math.max(30, Math.ceil((options.studentIds.length || 30) * 1.25));
    const existing = await prisma.courseOffering.findFirst({ where: { subjectId: subject.id, sessionId, sectionId, roomType: options.roomType, durationMinutes: options.durationMinutes } });
    if (existing) {
      await prisma.facultyAllocation.deleteMany({ where: { offeringId: existing.id } });
      await prisma.enrollment.deleteMany({ where: { offeringId: existing.id } });
      await prisma.offeringEligibility.deleteMany({ where: { offeringId: existing.id } });
    }
    const offering = existing
      ? await prisma.courseOffering.update({
          where: { id: existing.id },
          data: {
            eligibleProgramId: legacyProgram ? programIds[legacyProgram] : null,
            capacity, weeklySessions: options.weeklySessions, registrationOpen: options.registrationOpen,
            allocations: { create: { facultyId: nextFaculty() } },
            enrollments: { create: options.studentIds.map(studentId => ({ studentId, status: "CONFIRMED" })) },
            eligiblePrograms: { create: (options.eligibility || []).map(item => ({ programId: programIds[item.programCode], minSemester: item.min ?? null, maxSemester: item.max ?? null })) },
          },
        })
      : await prisma.courseOffering.create({
          data: {
            subjectId: subject.id, sessionId, departmentId: subject.departmentId, sectionId,
            eligibleProgramId: legacyProgram ? programIds[legacyProgram] : null,
            capacity, weeklySessions: options.weeklySessions, durationMinutes: options.durationMinutes, roomType: options.roomType,
            registrationOpen: options.registrationOpen,
            allocations: { create: { facultyId: nextFaculty() } },
            enrollments: { create: options.studentIds.map(studentId => ({ studentId, status: "CONFIRMED" })) },
            eligiblePrograms: { create: (options.eligibility || []).map(item => ({ programId: programIds[item.programCode], minSemester: item.min ?? null, maxSemester: item.max ?? null })) },
          },
        });
    count(existing ? "offeringsUpdated" : "offerings");
    count("enrollments", options.studentIds.length);
    return offering;
  }

  for (const sectionKey of ["BTECH-CSE-7-A-2023", "BTECH-CSE-7-B-2023"]) {
    const ids = studentIdsBySection[sectionKey];
    await createOffering({ subjectCode: "BTCS-SE", sectionKey, weeklySessions: 3, durationMinutes: 55, roomType: "CLASSROOM", registrationOpen: false, studentIds: ids });
    await createOffering({ subjectCode: "BTCS-AI", sectionKey, weeklySessions: 3, durationMinutes: 55, roomType: "CLASSROOM", registrationOpen: false, studentIds: ids });
    await createOffering({ subjectCode: "BTCS-SE-LAB", sectionKey, weeklySessions: 1, durationMinutes: 110, roomType: "LABORATORY", registrationOpen: false, studentIds: ids });
    await createOffering({ subjectCode: "BTCS-PROJ", sectionKey, weeklySessions: 2, durationMinutes: 110, roomType: "CLASSROOM", registrationOpen: false, studentIds: ids });
  }

  const cseAStudents = studentIdsBySection["BTECH-CSE-7-A-2023"];
  const electiveCodes = Array.from(new Set(Object.values(chosenByStudent).flatMap(value => [value.one, value.two, value.mdc])))
    .filter(code => code !== "MDC-101" && code !== "MDC-102" && code !== "MDC-113" && code !== "MDC-111");
  for (const code of electiveCodes) {
    const studentIds = cseAStudents.filter(id => { const choice = chosenByStudent[id]; return choice && [choice.one, choice.two, choice.mdc].includes(code); });
    const subject = await prisma.subject.findUniqueOrThrow({ where: { code } });
    const isMdc = subject.category === "MULTIDISCIPLINARY";
    await createOffering({
      subjectCode: code, weeklySessions: 3, durationMinutes: 55, roomType: "CLASSROOM", registrationOpen: true, studentIds,
      eligibility: isMdc ? [{ programCode: "BTECH-CSE", min: 7, max: 7 }, { programCode: "BTECH-IT" }, { programCode: "BTECH-AIML" }, { programCode: "BTECH-DS" }] : [{ programCode: "BTECH-CSE", min: 7, max: 7 }],
    });
  }

  const corePlans: [string, string, string, string][] = [
    ["BTECH-AIML-7-A-2023", "AIML-101", "AIML-102", "AIML-103"],
    ["BTECH-IT-7-A-2023", "IT-101", "IT-102", "IT-103"],
    ["BTECH-DS-7-A-2023", "DS-101", "DS-102", "DS-103"],
    ["BBA-5-A-2024", "MGMT-101", "MGMT-102", "MGMT-103"],
  ];
  for (const [sectionKey, first, second, third] of corePlans) {
    const ids = studentIdsBySection[sectionKey];
    for (const code of [first, second, third]) await createOffering({ subjectCode: code, sectionKey, weeklySessions: 3, durationMinutes: 55, roomType: "CLASSROOM", registrationOpen: false, studentIds: ids });
  }

  const mdcPlans: { code: string; programCodes: string[] }[] = [
    { code: "MDC-101", programCodes: ["BTECH-CSE", "BTECH-IT", "BTECH-AIML", "BTECH-IOT", "BTECH-DS", "BTECH-ECE", "BTECH-ME", "BTECH-CE"] },
    { code: "MDC-109", programCodes: ["BBA", "BCA", "BTECH-ME", "BTECH-CE", "BTECH-ECE"] },
    { code: "MDC-113", programCodes: ["BTECH-CSE", "BTECH-IT", "BTECH-AIML", "BBA"] },
    { code: "MDC-102", programCodes: ["BTECH-CSE", "BTECH-IT", "BTECH-AIML", "BTECH-DS", "BTECH-ECE", "BTECH-ME", "BTECH-CE"] },
    { code: "MDC-111", programCodes: ["BTECH-CSE", "BTECH-IT", "BCA", "BBA"] },
  ];
  for (const [planIndex, plan] of mdcPlans.entries()) {
    const eligibleStudentIds = Object.entries(studentIdsBySection)
      .filter(([key]) => plan.programCodes.some(code => key.startsWith(`${code}-`)))
      .flatMap(([key, ids]) => ids.filter((id, index) => key === "BTECH-CSE-7-A-2023" ? chosenByStudent[id]?.mdc === plan.code : index % mdcPlans.length === planIndex));
    await createOffering({ subjectCode: plan.code, weeklySessions: 3, durationMinutes: 55, roomType: "CLASSROOM", registrationOpen: true, studentIds: eligibleStudentIds, eligibility: plan.programCodes.map(programCode => ({ programCode })) });
  }

  const availabilitySlots = await prisma.timeSlot.findMany({ where: { sessionId, sectionId: null, day: { lte: 2 } }, take: 4 });
  await prisma.facultyAvailability.deleteMany({ where: { facultyId: demoFaculty.id } });
  for (const slot of availabilitySlots) await prisma.facultyAvailability.create({ data: { facultyId: demoFaculty.id, slotId: slot.id, type: "UNAVAILABLE" } });
  count("facultyAvailability", availabilitySlots.length);

  const summary = Object.entries(counts).map(([key, value]) => `${key}: ${value}`).join(", ");
  console.log(`Seed complete. ${summary}`);
  console.log(`Demo login IDs (password from DEMO_ACCOUNT_PASSWORD): ${Array.from(new Set(demoAccounts)).join(", ")}`);
  console.log(`Primary administrator unchanged: ${adminEmail}`);
  console.log(`Current session: ${currentSession} (${sessionId})`);
}

main().catch(error => { console.error(error); process.exit(1); });
