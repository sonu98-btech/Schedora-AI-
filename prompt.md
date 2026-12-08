# MASTER DEVELOPMENT PROMPT — TIMEAI

## 1. Project Overview

Act as a senior full-stack developer, AI engineer, database architect, security engineer and UI/UX designer.

Build a complete, fully functional web application titled:

**AI-Based Timetable Generation System Aligned with NEP 2020 for Multidisciplinary Education Structures**

Application name: TimeAI.

The system must automatically generate intelligent, optimized and clash-free academic timetables for colleges and universities while supporting multidisciplinary education, flexible subject selection, credit-based academic structures and cross-department course enrollment.

Develop a real full-stack application, not a static prototype. All dashboards, authentication, database operations, forms, buttons, scheduling algorithms and workflows must function properly.

## 2. Mandatory Technology Stack

Use:

- Next.js with App Router.
- TypeScript.
- React.
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- React Hook Form.
- Zod.
- TanStack Table.
- Recharts.
- FullCalendar or a custom timetable component.
- MySQL relational database.
- Prisma ORM.
- Auth.js / NextAuth.
- Bcrypt password hashing.
- Next.js Route Handlers.
- Next.js Server Actions where appropriate.
- Python.
- FastAPI.
- Google OR-Tools CP-SAT Solver.
- Pydantic.
- ExcelJS.
- jsPDF.
- Sonner notifications.
- Configurable SMTP email service.
- Docker and Docker Compose.
- Playwright and Pytest.

Strict database requirements:

- Use MySQL as the primary application database.
- Do not use MongoDB.
- Do not use Mongoose.
- Do not use Firebase as the primary database.
- Use relational database tables, foreign keys, primary keys, unique constraints and indexes.
- Use Prisma schema, migrations, generated client and database seed scripts.
- Use mutually compatible stable dependency versions.

Do not create a separate Express.js backend. Next.js must handle the application backend.

Python must handle the AI optimization engine.

## 3. Project Objectives

The application must:

1. Generate academic timetables automatically.
2. Prevent faculty scheduling conflicts.
3. Prevent classroom and laboratory conflicts.
4. Prevent student scheduling conflicts.
5. Support multidisciplinary subjects.
6. Support cross-department electives.
7. Manage configurable academic credit requirements.
8. Optimize faculty and student schedules.
9. Improve classroom utilization.
10. Generate personalized student timetables.
11. Support faculty availability and preferences.
12. Support automatic rescheduling.
13. Provide real-time generation job status and analytics.
14. Reduce manual administrative workload.

## 4. System Architecture

Architecture:

    Admin / HOD / Faculty / Student
                    |
                    v
             Next.js Frontend
                    |
                    v
          Authentication and RBAC
                    |
                    v
             Next.js Backend
               |          |
               v          v
          Prisma ORM    AI Service
               |          |
               v          v
             MySQL     Python + FastAPI
                          |
                          v
                     CP-SAT Solver
                          |
                          v
                  Validated Timetable
                          |
                          v
                MySQL Draft Timetable
                          |
                          v
                   Admin Approval
                          |
                          v
                 Published Timetable

Next.js is responsible for authentication, authorization, UI, database access and institutional business logic.

Python is responsible for actual timetable optimization.

Use a durable MySQL-backed generation job queue so that long-running scheduling operations do not block browser requests.

Keep the AI service private. Use authenticated internal APIs between the application and AI service.

## 5. User Roles

Create four primary roles:

- ADMIN
- HOD
- FACULTY
- STUDENT

Each role must have separate navigation, dashboard, permissions and protected routes.

### Admin

The administrator can:

- Manage institution settings.
- Manage academic years and terms.
- Create departments and academic programs.
- Manage semesters, batches and sections.
- Create and import HOD, faculty and student accounts.
- Manage subjects and course offerings.
- Manage faculty allocations.
- Manage classrooms and laboratories.
- Configure time slots.
- Configure academic rules and credits.
- Configure multidisciplinary electives.
- Review academic data.
- Generate AI timetables.
- Validate, edit, lock and publish timetables.
- Approve rescheduling requests.
- Manage announcements and notifications.
- View analytics and reports.
- Manage user accounts and audit logs.

### HOD

HOD access must be restricted to the assigned department and explicitly authorized shared academic resources.

HOD can:

- View department dashboard.
- Manage department faculty and student academic records.
- Request new user accounts from the administrator.
- Manage department subjects.
- Create department course offerings.
- Assign eligible faculty to subjects.
- Configure weekly teaching requirements within institutional rules.
- Manage department sections.
- Review faculty availability.
- Review elective enrollments.
- Approve or reject authorized elective requests.
- View department timetable.
- Request timetable changes.
- Review faculty leave requests.
- View faculty workload.
- View department analytics.
- Publish department announcements.
- Download department timetables.

An HOD may also have a faculty profile and teaching assignments.

### Faculty

Faculty can:

- View personal dashboard.
- View daily and weekly teaching timetable.
- View assigned subjects and sections.
- View students enrolled in assigned courses.
- Configure availability.
- Configure preferred teaching periods.
- Mark unavailable periods.
- Apply for leave.
- Request lecture rescheduling or swaps.
- View classroom information.
- View teaching workload.
- Receive notifications.
- Download timetable.
- Manage personal profile.

Faculty cannot directly modify a published timetable.

### Student

Students can:

- View personal dashboard.
- View today's classes.
- View personalized weekly timetable.
- View core subjects.
- Browse eligible multidisciplinary courses.
- Select electives.
- Submit enrollment requests.
- Track approval status.
- Drop or change subjects within authorized periods.
- View registered credits.
- View earned credits if completion data is available.
- View faculty and classroom information.
- Report scheduling conflicts.
- Receive notifications.
- Download personal timetable.
- Manage personal profile.

Students must only access their own private records and authorized shared information.

## 6. Authentication and Authorization

Implement secure credentials-based authentication using Auth.js, Prisma and MySQL.

### Common Login Page

Include:

- Institution logo.
- TimeAI branding.
- Institutional email or login ID.
- Password.
- Show/hide password.
- Remember me with defined session expiration behavior.
- Forgot password.
- Login button.
- Loading and validation states.

Optional role selector may improve the UI, but the actual role must always be determined from MySQL.

### Role-Based Login Flow

    User enters credentials
              |
              v
        Validate input
              |
              v
      Find user using Prisma
              |
              v
     Verify Bcrypt password
              |
              v
      Check account status
              |
              v
       Create JWT session
              |
              v
       Read database role
              |
              v
     Redirect to role dashboard

Redirect routes:

- /admin/dashboard
- /hod/dashboard
- /faculty/dashboard
- /student/dashboard

Implement protected layouts, server-side route guards and API authorization.

Do not rely only on client-side route protection.

### Account Creation

Do not allow unrestricted public registration.

Admin creates HOD, faculty and student accounts manually or through bulk Excel/CSV import.

Account creation flow:

1. Admin chooses account role.
2. Admin enters institutional information.
3. Validate unique email and login ID.
4. Create user and corresponding academic profile in one database transaction.
5. Generate secure account activation token or temporary credential.
6. Deliver activation instructions securely.
7. User activates account.
8. User sets or changes password.
9. User accesses the assigned dashboard.

Create the first administrator using a secure seed script.

Read initial administrator credentials from environment variables.

### Password Reset

Implement:

- Forgot password form.
- Cryptographically secure reset token.
- Hashed token storage in MySQL.
- Token expiration.
- Single-use token.
- Password reset form.
- Session revocation after password reset.

### Security

- Hash passwords using Bcrypt.
- Never store plaintext passwords.
- Use HTTP-only secure cookies in production.
- Implement login rate limiting.
- Use Prisma parameterized queries.
- Never construct unsafe raw SQL from user input.
- Prevent SQL injection and XSS.
- Protect state-changing requests against CSRF where applicable.
- Validate all inputs with Zod.
- Check role, institution and department access on the server.
- Prevent unauthorized role escalation.
- Reject inactive accounts.
- Use session version checks for session revocation.
- Protect all environment secrets.
- Maintain audit logs.
- Exclude password hashes and private tokens from API responses.

## 7. Public Website

Create:

- /
- /about
- /features
- /login
- /forgot-password
- /reset-password
- /activate-account
- /contact
- /privacy
- /unauthorized

Landing page sections:

- Hero section.
- Project introduction.
- AI timetable generation.
- Multidisciplinary education features.
- Benefits for institutions.
- System workflow.
- User roles.
- FAQ.
- Login call-to-action.
- Professional footer.

## 8. Institution Setup

Create a guided administration setup wizard.

Step 1: Institution profile.

Collect institution name, code, logo, address, affiliation, official email and timezone.

Step 2: Academic session.

Configure academic year, term, semester dates, registration dates and holidays.

Step 3: Departments.

Create departments such as CSE, ECE, Mechanical Engineering, Management, Humanities and Applied Sciences.

Assign HOD accounts to departments.

Step 4: Programs.

Create B.Tech CSE, B.Tech ECE, BBA, BCA, MBA, MCA or other configurable programs.

Store program duration, total semesters and credit requirements.

Step 5: Semesters and sections.

Create semesters, batches, sections and laboratory groups.

Support multiple sections and programs.

Preserve historical academic records.

## 9. Faculty Management

Faculty information:

- Faculty ID.
- Employee ID.
- Full name.
- Institutional email.
- Phone.
- Department.
- Designation.
- Qualification.
- Specialization.
- Eligible subjects.
- Maximum weekly teaching hours.
- Maximum daily teaching hours.
- Preferred periods.
- Unavailable periods.
- Employment status.

Features:

- Add, edit, archive and search faculty.
- Bulk import.
- Department filtering.
- Subject allocation.
- Faculty availability.
- Weekly workload.
- Personal timetable.

Availability workflow:

1. Faculty opens availability calendar.
2. Faculty marks periods as available, unavailable or preferred.
3. Faculty submits availability.
4. HOD reviews it where required.
5. Approved availability becomes available to the AI engine.

Mandatory unavailability is a hard constraint.

Preferred periods are soft constraints.

## 10. Student Management

Student information:

- Student ID.
- University roll number.
- Registration number.
- Name.
- Email.
- Phone.
- Department.
- Program.
- Academic batch.
- Semester.
- Section.
- Academic status.

Features:

- Add and edit students.
- Bulk import.
- Assign program and semester.
- Assign section.
- Register core subjects.
- Manage electives.
- Promote students to next semester.
- Search and filter.
- Archive inactive students.
- View personalized timetable.

Every student must have a corresponding user account.

Preserve historical enrollments during semester promotion.

## 11. Subject Management

Support:

- Core subjects.
- Discipline-specific electives.
- Open electives.
- Multidisciplinary courses.
- Skill Enhancement Courses.
- Ability Enhancement Courses.
- Value Added Courses.
- Minor subjects.
- Practical subjects.
- Projects.
- Tutorials.
- Seminars.

Make subject categories configurable.

Subject fields:

- Subject code.
- Subject name.
- Offering department.
- Category.
- Credits.
- Lecture hours.
- Tutorial hours.
- Practical hours.
- Prerequisites.
- Required classroom type.
- Required facilities.
- Active status.

Separate permanent subject catalog records from term-specific course offerings.

Course offerings must contain:

- Academic session.
- Subject.
- Eligible programs and semesters.
- Assigned faculty.
- Enrolled students.
- Enrollment capacity.
- Teaching requirements.
- Registration status.

Support multiple offerings of the same subject for different sections.

Support L-T-P structures.

Store academic credits separately from classroom contact hours.

## 12. NEP 2020 Multidisciplinary Education

The main feature is cross-department academic flexibility.

Example:

A CSE student may select Digital Marketing from Management.

A BBA student may select Artificial Intelligence from CSE.

A Mechanical Engineering student may select Entrepreneurship.

These are examples, not universally guaranteed subject combinations. Actual eligibility must follow institutional rules.

### Course Configuration

Allow administrators and authorized HODs to configure:

- Offering department.
- Eligible departments.
- Eligible programs.
- Eligible semesters.
- Prerequisites.
- Credits.
- Weekly lecture requirements.
- Seat capacity.
- Registration dates.
- Approval requirements.

### Student Elective Enrollment Flow

    Student opens elective module
                   |
                   v
        View eligible subjects
                   |
                   v
          Select desired course
                   |
                   v
         Check academic eligibility
                   |
                   v
          Check credit limits
                   |
                   v
           Check prerequisites
                   |
                   v
          Check available seats
                   |
                   v
         Submit enrollment request
                   |
                   v
          HOD approval if required
                   |
                   v
           Confirm enrollment
                   |
                   v
          Include in AI scheduling

Use MySQL transactions and appropriate locking to prevent simultaneous enrollment requests from exceeding available seats.

### Credit Management

Support configurable:

- Minimum semester credits.
- Maximum semester credits.
- Core credit requirements.
- Elective credit requirements.
- Multidisciplinary credit requirements.
- Minor course requirements.

Do not hardcode universal NEP credit values.

Support optional internal credit tracking. Do not claim integration with the Academic Bank of Credits unless a real authorized integration exists.

### Multidisciplinary Conflict Prevention

The AI engine must use actual student-course enrollment relationships.

If a CSE student selects Digital Marketing, the Digital Marketing class must not overlap with any other class in that student's confirmed enrollment list.

Departments sharing students, teachers or rooms must be scheduled together or checked against fixed existing assignments.

## 13. Classrooms and Laboratories

Room fields:

- Room ID.
- Room number.
- Building.
- Floor.
- Room type.
- Capacity.
- Department ownership.
- Shared status.
- Facilities.
- Availability.
- Active status.

Room types:

- Standard classroom.
- Computer laboratory.
- Electronics laboratory.
- Mechanical workshop.
- Seminar hall.
- Auditorium.
- Smart classroom.

Features:

- Add and edit rooms.
- Configure room availability.
- Mark rooms unavailable.
- View room timetable.
- View utilization.
- Configure required facilities.

The AI engine must enforce room capacity, compatibility and availability.

## 14. Time Slot Management

Allow administrators to configure:

- Working days.
- Lecture periods.
- Start and end times.
- Lunch breaks.
- Reserved periods.
- Saturday schedules.
- Holidays.
- Continuous laboratory sessions.
- Different schedules for different days.

Example:

09:00–10:00: Period 1

10:00–11:00: Period 2

11:00–12:00: Period 3

12:00–13:00: Period 4

13:00–14:00: Lunch

14:00–15:00: Period 5

15:00–16:00: Period 6

16:00–17:00: Period 7

Sessions must not overlap breaks or unavailable periods.

## 15. MySQL Relational Database Design

Design a normalized relational database using MySQL and Prisma.

Use InnoDB tables, suitable character encoding, foreign keys, unique constraints and indexes.

Create the following tables.

### Authentication Tables

**users**

- id: Primary key
- institution_id: Foreign key
- name
- email
- login_id
- password_hash
- role
- department_id: Nullable foreign key
- is_active
- must_change_password
- session_version
- last_login
- created_at
- updated_at

**password_reset_tokens**

- id
- user_id
- token_hash
- expires_at
- used_at

**account_activation_tokens**

- id
- user_id
- token_hash
- expires_at
- used_at

Use Auth.js JWT sessions and credential authentication. Implement additional authentication tables only if required by the chosen Auth.js configuration.

### Institution Tables

**institutions**

- id
- name
- code
- logo_url
- address
- email
- timezone
- settings

**academic_sessions**

- id
- institution_id
- academic_year
- term
- start_date
- end_date
- registration_start
- registration_end
- is_active

**departments**

- id
- institution_id
- name
- code
- hod_user_id
- description
- is_active

**programs**

- id
- department_id
- name
- code
- duration
- total_semesters

**semesters**

- id
- academic_session_id
- program_id
- semester_number
- status

**sections**

- id
- semester_id
- name
- batch
- capacity

### Student and Faculty Tables

**students**

- id
- user_id
- roll_number
- registration_number
- program_id
- department_id
- current_semester_id
- section_id
- academic_status

**faculty**

- id
- user_id
- employee_id
- department_id
- designation
- qualification
- specialization
- maximum_weekly_minutes
- maximum_daily_minutes
- is_active

**faculty_eligible_subjects**

- faculty_id
- subject_id

**student_academic_records**

- id
- student_id
- academic_session_id
- semester_id
- section_id
- academic_status

**student_groups**

- id
- section_id
- name
- group_type

**student_group_members**

- student_group_id
- student_id

### Subject and Enrollment Tables

**subjects**

- id
- department_id
- subject_code
- subject_name
- category
- credits
- lecture_minutes
- tutorial_minutes
- practical_minutes
- required_room_type
- is_active

**subject_prerequisites**

- subject_id
- prerequisite_subject_id

**course_offerings**

- id
- subject_id
- academic_session_id
- offering_department_id
- capacity
- registration_status
- approval_required

**course_offering_programs**

- course_offering_id
- program_id

**course_offering_semesters**

- course_offering_id
- semester_id

**course_offering_sections**

- course_offering_id
- section_id

**course_offering_requirements**

- id
- course_offering_id
- session_type
- sessions_per_week
- duration_minutes
- required_room_type

**faculty_allocations**

- id
- course_offering_id
- faculty_id
- teaching_type
- assigned_minutes

**enrollments**

- id
- student_id
- course_offering_id
- academic_session_id
- enrollment_type
- status
- approved_by
- approved_at
- created_at

**academic_rules**

- id
- academic_session_id
- program_id
- minimum_credits
- maximum_credits
- core_credit_requirement
- elective_credit_requirement
- multidisciplinary_credit_requirement
- additional_rules

**course_completions**

- id
- student_id
- course_offering_id
- completion_status
- earned_credits

### Classroom and Resource Tables

**rooms**

- id
- institution_id
- department_id
- room_number
- building
- floor
- room_type
- capacity
- is_shared
- is_active

**facilities**

- id
- name

**room_facilities**

- room_id
- facility_id

**course_offering_required_facilities**

- course_offering_id
- facility_id

**time_slots**

- id
- academic_session_id
- day_of_week
- period_number
- start_time
- end_time
- is_break
- is_active

**faculty_availability**

- id
- faculty_id
- time_slot_id
- availability_type
- approval_status

**room_availability**

- id
- room_id
- time_slot_id
- availability_status

**academic_calendar_events**

- id
- academic_session_id
- title
- start_date
- end_date
- event_type

### AI Scheduling Tables

**scheduling_constraints**

- id
- academic_session_id
- name
- constraint_type
- weight
- configuration
- is_enabled

**generation_snapshots**

- id
- academic_session_id
- input_data
- input_hash
- created_at

**generation_jobs**

- id
- academic_session_id
- requested_by
- snapshot_id
- status
- solver_status
- solver_configuration
- worker_id
- lease_expires_at
- retry_count
- cancel_requested
- error_details
- started_at
- completed_at

**teaching_sessions**

- id
- generation_snapshot_id
- course_offering_id
- session_type
- duration_minutes
- session_number

**teaching_session_faculty**

- teaching_session_id
- faculty_id

**teaching_session_groups**

- teaching_session_id
- student_group_id

**teaching_session_students**

- teaching_session_id
- student_id

### Timetable Tables

**timetables**

- id
- academic_session_id
- generation_job_id
- parent_timetable_id
- version
- status
- solver_status
- metrics
- effective_from
- published_at
- created_by

**timetable_entries**

- id
- timetable_id
- teaching_session_id
- course_offering_id
- room_id
- day_of_week
- start_time
- end_time
- session_type
- is_locked

**timetable_entry_faculty**

- timetable_entry_id
- faculty_id

**timetable_entry_slots**

- timetable_entry_id
- time_slot_id

**timetable_entry_students**

- timetable_entry_id
- student_id

**published_timetable_versions**

- academic_session_id
- timetable_id
- effective_from
- effective_until

**timetable_exceptions**

- id
- timetable_id
- timetable_entry_id
- exception_date
- exception_type
- replacement_room_id
- replacement_start_time
- replacement_end_time
- approval_details

Include supporting exception faculty and student occupancy tables where needed.

### Request and Notification Tables

**leave_requests**

- id
- faculty_id
- start_date
- end_date
- reason
- status
- hod_approval
- admin_approval

**rescheduling_requests**

- id
- requested_by
- requested_date
- reason
- status
- hod_approval
- admin_approval
- resulting_timetable_id

**rescheduling_request_entries**

- request_id
- timetable_entry_id

**notifications**

- id
- user_id
- title
- message
- type
- is_read
- created_at

**announcements**

- id
- created_by
- department_id
- target_role
- title
- message
- published_at

**audit_logs**

- id
- user_id
- action
- entity_type
- entity_id
- previous_value
- updated_value
- created_at

Add any necessary supporting tables.

Use JSON columns only for appropriate flexible configuration, immutable scheduling snapshots, diagnostic details and audit metadata.

Do not store ordinary many-to-many relationships as comma-separated strings or JSON arrays. Use relational junction tables.

## 16. Database Relationships

Implement these important relationships:

- Institution has many departments.
- Institution has many academic sessions.
- Department has many programs.
- Department has many faculty members.
- Department has an assigned HOD.
- Program has many semesters.
- Semester has many sections.
- Section has many students.
- User has a student or faculty profile where appropriate.
- Department offers many subjects.
- Subject has many course offerings.
- Faculty and course offerings have many-to-many relationships through faculty allocations.
- Students and course offerings have many-to-many relationships through enrollments.
- Course offerings have many teaching sessions.
- Timetable has many timetable entries.
- Room has many timetable entries.
- Timetable entries may have multiple faculty and occupied periods.
- User has many notifications.

Create an ER diagram using Mermaid and document the relationship cardinalities.

### Database Integrity

Implement unique constraints for:

- Institution code.
- Institutional email.
- Institutional login ID.
- Department code within an institution.
- Program code within an institution.
- Student roll number within an institution.
- Faculty employee ID within an institution.
- Subject code within an institution.
- Course enrollment for a student and course offering.
- Faculty eligibility combinations.
- Timetable versions within their scope.
- Occupancy records where appropriate.

Use composite primary keys or unique indexes on junction tables.

Use foreign key restrictions to prevent accidental deletion of referenced academic records.

Archive historical records instead of permanently deleting them.

Include indexes for enrollment queries, academic session queries, role-based queries, timetable retrieval and job queue processing.

Prevent cross-institution relationships using appropriate composite keys and server-side integrity validation.

Use transactions for account creation, enrollment approval, timetable publication and important related operations.

## 17. Prisma ORM Configuration

Create:

    prisma/
      schema.prisma
      migrations/
      seed.ts

Configure Prisma for MySQL.

The database provider must be mysql.

Use DATABASE_URL through the configuration mechanism appropriate for the installed Prisma version.

Example environment variable:

    DATABASE_URL="mysql://username:password@localhost:3306/timeai"

Generate the complete Prisma schema containing:

- Models.
- Enums.
- Primary keys.
- Foreign key relationships.
- Composite keys.
- Unique constraints.
- Indexes.
- Default values.
- Created and updated timestamps.

Use consistent naming conventions.

Use Prisma Client in a reusable server-only database module.

Prevent excessive database connections during development and production.

Implement:

- Database migrations.
- Development seed script.
- Production migration commands.
- Prisma client generation.
- Connection error handling.
- Transaction utilities.

Document the exact commands required by the installed Prisma version.

## 18. AI Algorithm — CP-SAT

Use Google OR-Tools CP-SAT Solver implemented in Python.

CP-SAT stands for Constraint Programming - Satisfiability.

The academic scheduling problem must be modeled as a Constraint Satisfaction and Optimization Problem.

Do not use random generation, hardcoded schedules or an LLM as the primary timetable generation algorithm.

No machine learning training dataset is required.

### Input Data

The AI engine receives:

- Academic session.
- Departments.
- Programs.
- Semesters.
- Sections.
- Students.
- Confirmed enrollments.
- Course offerings.
- Faculty allocations.
- Faculty availability.
- Room capacity.
- Room facilities.
- Room availability.
- Available time slots.
- Required session durations.
- Hard constraints.
- Soft constraints and weights.
- Existing locked sessions.

Create an immutable JSON snapshot of scheduling inputs and store it in MySQL for every generation job.

### Teaching Event Creation

Example:

DBMS requires three one-hour lectures and one two-hour practical session.

Create four teaching events:

- DBMS Lecture 1.
- DBMS Lecture 2.
- DBMS Lecture 3.
- DBMS Practical 1.

Each event includes:

- Unique event ID.
- Course offering.
- Faculty.
- Enrolled students or groups.
- Duration.
- Required room type.
- Required room capacity.
- Required facilities.

Schedule shared teaching sessions rather than independently generating every student's timetable.

Derive personalized timetables from confirmed enrollments.

### Decision Variables

Define:

    x[e, r, t] = 1

when teaching event e is assigned to room r starting at time slot t.

Otherwise:

    x[e, r, t] = 0

Create variables only for compatible rooms and time periods.

Multi-period sessions must occupy every required continuous period.

### Hard Constraints

Implement these mandatory constraints:

1. Each teaching session is scheduled exactly once.
2. A faculty member cannot teach overlapping sessions.
3. A student cannot attend overlapping sessions.
4. A classroom cannot host overlapping sessions.
5. Room capacity must satisfy enrollment.
6. Practical sessions must use compatible laboratories.
7. Faculty availability must be respected.
8. Room availability must be respected.
9. All weekly teaching requirements must be completed.
10. Multi-period laboratories must receive continuous periods.
11. Classes cannot overlap prohibited breaks.
12. Mandatory daily and weekly workload limits must be respected.
13. Locked timetable entries must remain unchanged.
14. Cross-department elective conflicts must be prevented.
15. Only qualified and assigned faculty can teach a subject.
16. Academic calendar restrictions must be respected.

Check actual overlapping time intervals, not only identical starting slots.

Hard constraints must never be silently relaxed.

### Soft Constraints

Optimize:

- Student idle gaps.
- Faculty idle gaps.
- Preferred teaching periods.
- Excessive consecutive lectures.
- Distribution of subjects across the week.
- Room utilization.
- Room capacity wastage.
- Unnecessary room changes.
- Faculty daily workload distribution.
- Undesirable early or late lectures.
- Changes to existing schedules during rescheduling.

Make soft constraint weights configurable.

Default weights:

- Student gap penalty: 20.
- Faculty gap penalty: 15.
- Faculty preference violation: 10.
- Consecutive lecture penalty: 15.
- Subject distribution penalty: 10.
- Room change penalty: 5.
- Room capacity wastage: 5.
- Daily workload imbalance: 10.

Define measurable integer penalty units.

Minimize the total weighted penalty.

A valid schedule must satisfy every hard constraint before optimizing soft preferences.

### Algorithm Workflow

1. Retrieve scheduling data from MySQL using Prisma.
2. Create immutable generation snapshot.
3. Validate scheduling inputs.
4. Convert course requirements into teaching sessions.
5. Identify compatible room and time combinations.
6. Build student enrollment conflict relationships.
7. Initialize CP-SAT model.
8. Create Boolean decision variables.
9. Add hard constraints.
10. Construct soft constraint penalty variables.
11. Define weighted minimization objective.
12. Execute CP-SAT solver with configurable limits.
13. Check solver status.
14. Extract assignments.
15. Independently validate all hard constraints.
16. Calculate scheduling metrics.
17. Return result to Next.js.
18. Save validated timetable as a draft in MySQL.
19. Allow admin review.
20. Publish after approval.

### Pseudocode

    FUNCTION generateTimetable(input):

        validateInput(input)

        events = createTeachingSessions(input)

        model = initializeCPSATModel()

        variables = createCompatibleAssignments(
            events,
            rooms,
            timeSlots
        )

        addUniqueSessionConstraints()
        addFacultyConflictConstraints()
        addStudentConflictConstraints()
        addRoomConflictConstraints()
        addCapacityConstraints()
        addAvailabilityConstraints()
        addLabDurationConstraints()
        addMultidisciplinaryConstraints()
        addWorkloadConstraints()
        addLockedSessionConstraints()

        penalties = createSoftConstraintPenalties()

        model.minimize(weightedSum(penalties))

        result = solve(model)

        IF result is OPTIMAL or FEASIBLE:

            timetable = extractAssignments(result)

            IF independentlyValidate(timetable):

                RETURN timetable, metrics

            ELSE:

                RETURN validationError

        ELSE IF result is INFEASIBLE:

            RETURN infeasibilityDiagnostics

        ELSE IF result is MODEL_INVALID:

            RETURN modelError

        ELSE:

            RETURN noSolutionFoundWithinLimits

    END FUNCTION

### Infeasible Timetables

If no feasible timetable exists, show meaningful explanations.

Examples:

- Insufficient classrooms.
- Insufficient laboratory capacity.
- Faculty unavailable.
- Conflicting locked periods.
- Excessive teaching requirements.
- Impossible multidisciplinary enrollment combinations.

Implement pre-solver feasibility checks and assumption-based diagnostics where practical.

Do not confuse proven infeasibility with a solver timeout.

A feasible result is not necessarily globally optimal.

Show the actual solver status.

## 19. AI Generation Wizard

Create an administrative generation wizard.

Step 1: Select academic scheduling scope.

Step 2: Validate institutional data.

Display missing faculty allocations, invalid enrollments, unavailable resources and incomplete subject requirements.

Step 3: Configure optimization preferences.

Provide presets:

- Balanced.
- Student-friendly.
- Faculty-friendly.
- Resource-efficient.
- Minimal schedule changes.

Step 4: Start generation.

Create a durable generation job in MySQL.

Step 5: Display actual generation status.

Statuses:

- Queued.
- Validating.
- Solving.
- Validating result.
- Completed.
- Infeasible.
- Failed.
- Cancelled.

Do not display fake progress percentages.

Step 6: Review result.

Display:

- Solver status.
- Generation duration.
- Scheduled sessions.
- Unscheduled sessions.
- Hard constraint violations.
- Faculty idle gaps.
- Student idle gaps.
- Classroom utilization.
- Weighted objective score.

Step 7: Publish.

Revalidate against current institutional data before publication.

If underlying data changed after snapshot creation, require revalidation or regeneration.

Publish the timetable transactionally and notify affected users.

## 20. Timetable Management

Create:

- Institution timetable.
- Department timetable.
- Program timetable.
- Semester timetable.
- Section timetable.
- Faculty timetable.
- Student timetable.
- Classroom timetable.
- Laboratory timetable.
- Subject timetable.

Features:

- Weekly calendar.
- Daily view.
- List view.
- Search.
- Filters.
- Subject color coding.
- Faculty details.
- Room details.
- Lecture type.
- Draft status.
- Published status.
- Version history.
- Effective dates.
- PDF export.
- Excel export.
- Print-friendly layout.

All views must derive from actual MySQL timetable records.

## 21. Manual Timetable Editor

Allow administrators to:

- Move sessions.
- Swap lectures.
- Change rooms.
- Change eligible faculty allocations.
- Lock sessions.
- Unlock sessions.

Validate every modification against all mandatory scheduling rules.

If invalid, reject the change and display the conflict.

Never directly mutate a published timetable.

Create a new draft version, validate it and publish after approval.

Maintain audit history.

## 22. Intelligent Rescheduling

Support:

- Faculty absence.
- Leave requests.
- Classroom unavailability.
- Laboratory unavailability.
- Academic events.
- Faculty allocation changes.

Workflow:

    Faculty submits request
               |
               v
        HOD reviews request
               |
               v
         Admin approval
               |
               v
       Identify affected sessions
               |
               v
       Preserve unaffected sessions
               |
               v
          Run CP-SAT repair
               |
               v
        Validate replacement
               |
               v
          Admin review
               |
               v
        Publish replacement
               |
               v
         Notify affected users

The algorithm must minimize changes to the existing published timetable.

Use existing assignments as the optimization baseline.

Lock unaffected sessions where possible.

For temporary one-day changes, create dated timetable exceptions instead of permanently modifying the recurring weekly schedule.

## 23. Admin Dashboard

Sidebar:

- Dashboard
- Institution Setup
- Academic Sessions
- Departments
- Programs
- Semesters
- Sections
- Faculty
- Students
- Subjects
- Course Offerings
- Faculty Allocations
- Multidisciplinary Courses
- Elective Enrollments
- Classrooms and Labs
- Time Slots
- Academic Rules
- AI Timetable Generator
- Timetables
- Rescheduling Requests
- Analytics
- Reports
- Notifications
- User Management
- Audit Logs
- Settings

Dashboard cards:

- Total students.
- Total faculty.
- Total departments.
- Total classrooms.
- Active subjects.
- Multidisciplinary courses.
- Pending approvals.
- Published timetables.

Include real workload charts, room utilization charts, recent generation jobs and pending requests.

## 24. HOD Dashboard

Sidebar:

- Dashboard
- Department Profile
- Faculty
- Students
- Subjects
- Sections
- Faculty Allocations
- Multidisciplinary Courses
- Elective Approvals
- Faculty Availability
- Department Timetable
- Requests
- Analytics
- Announcements
- Profile
- Settings

Show department-specific academic statistics, workload, pending requests and current timetable.

Apply department-level server-side authorization.

## 25. Faculty Dashboard

Sidebar:

- Dashboard
- My Timetable
- Today's Lectures
- Assigned Subjects
- My Students
- Availability
- Leave Requests
- Rescheduling Requests
- Workload
- Notifications
- Profile
- Settings

Show today's classes, next lecture, room information, assigned subjects, weekly teaching hours and pending requests.

Provide an interactive availability calendar.

## 26. Student Dashboard

Sidebar:

- Dashboard
- My Timetable
- Today's Classes
- My Subjects
- Multidisciplinary Courses
- Elective Selection
- Credit Overview
- Academic Calendar
- Notifications
- Announcements
- Profile
- Settings

Show:

- Upcoming lecture.
- Today's classes.
- Weekly timetable.
- Faculty information.
- Room location.
- Core subjects.
- Elective subjects.
- Registered credits.
- Pending enrollments.
- Announcements.

Two students from the same section may have different timetables because of their different subject enrollments.

## 27. Notification System

Implement in-app notifications and optional email delivery.

Events:

- Timetable published.
- Timetable updated.
- Classroom changed.
- Lecture rescheduled.
- Lecture cancelled.
- Elective approved or rejected.
- Leave approved or rejected.
- New announcement.
- Registration deadline.
- AI generation completed.

Provide notification history, unread counts, mark as read, mark all as read and notification preferences.

Notify only relevant users.

## 28. API Architecture

Authentication:

- /api/auth/*
- /api/auth/activate-account
- /api/auth/forgot-password
- /api/auth/reset-password
- /api/profile

Academic management:

- /api/institutions
- /api/academic-sessions
- /api/departments
- /api/programs
- /api/semesters
- /api/sections
- /api/faculty
- /api/students
- /api/subjects
- /api/course-offerings
- /api/faculty-allocations
- /api/rooms
- /api/time-slots
- /api/academic-rules

Multidisciplinary modules:

- /api/electives
- /api/electives/eligible
- /api/enrollments
- /api/enrollments/approve
- /api/enrollments/reject

Timetable modules:

- /api/timetable/generate
- /api/timetable/jobs
- /api/timetable/jobs/[id]
- /api/timetable/jobs/[id]/cancel
- /api/timetable/validate
- /api/timetable/publish
- /api/timetable/edit
- /api/timetable/reschedule
- /api/timetable/versions
- /api/timetable/student
- /api/timetable/faculty
- /api/timetable/department
- /api/timetable/section
- /api/timetable/classroom

Additional APIs:

- /api/notifications
- /api/analytics
- /api/reports
- /api/import
- /api/export
- /api/availability
- /api/leave-requests
- /api/rescheduling-requests
- /api/audit-logs

Implement appropriate HTTP methods, CRUD operations, pagination, search, filtering, error handling and input validation.

All protected APIs must enforce user permissions.

## 29. AI Service Integration

Keep Next.js and Prisma responsible for application database operations.

Implement authenticated internal endpoints for:

- Claiming queued jobs.
- Retrieving generation snapshots.
- Updating job status.
- Renewing job leases.
- Submitting results.
- Reporting failures.
- Checking cancellation requests.

The Python worker must:

1. Claim a queued job atomically.
2. Retrieve the immutable input snapshot.
3. Build the CP-SAT model.
4. Execute the optimization.
5. Validate output.
6. Submit results.
7. Update status.

Use MySQL transactions and appropriate row-locking or conditional updates for atomic job claiming.

Ensure job leases, retry handling and idempotent result submission.

Do not allow multiple workers to publish duplicate results.

Keep the Python service private and authenticate internal API calls.

No MongoDB dependencies should exist in the AI service.

## 30. Project Folder Structure

    timeai/
    |
    |-- prisma/
    |   |-- schema.prisma
    |   |-- migrations/
    |   |-- seed.ts
    |
    |-- src/
    |   |-- app/
    |   |   |-- (public)/
    |   |   |-- (auth)/
    |   |   |-- admin/
    |   |   |-- hod/
    |   |   |-- faculty/
    |   |   |-- student/
    |   |   |-- api/
    |   |   |-- layout.tsx
    |   |   |-- globals.css
    |   |
    |   |-- components/
    |   |   |-- ui/
    |   |   |-- layouts/
    |   |   |-- dashboards/
    |   |   |-- forms/
    |   |   |-- tables/
    |   |   |-- timetable/
    |   |   |-- charts/
    |   |
    |   |-- lib/
    |   |   |-- prisma.ts
    |   |   |-- permissions.ts
    |   |   |-- password.ts
    |   |
    |   |-- services/
    |   |-- repositories/
    |   |-- validations/
    |   |-- hooks/
    |   |-- types/
    |   |-- constants/
    |   |-- utils/
    |   |-- auth.ts
    |
    |-- ai-engine/
    |   |-- app/
    |   |   |-- main.py
    |   |   |-- worker.py
    |   |   |-- schemas/
    |   |   |-- solver/
    |   |   |   |-- scheduler.py
    |   |   |   |-- decision_variables.py
    |   |   |   |-- hard_constraints.py
    |   |   |   |-- soft_constraints.py
    |   |   |   |-- optimizer.py
    |   |   |   |-- validator.py
    |   |   |   |-- rescheduler.py
    |   |   |-- services/
    |   |-- tests/
    |   |-- requirements.txt
    |   |-- Dockerfile
    |
    |-- scripts/
    |-- tests/
    |-- docs/
    |-- public/
    |-- .env.example
    |-- docker-compose.yml
    |-- Dockerfile
    |-- package.json
    |-- README.md
    |-- PROJECT_REQUIREMENTS.md

Use a modular architecture.

Separate database access, business logic, UI and AI algorithms.

## 31. UI/UX Design

Create a professional educational SaaS interface.

Design requirements:

- Modern dashboard.
- Responsive layouts.
- Professional typography.
- Light and dark mode.
- Clean spacing.
- Indigo or blue primary color.
- Accessible colors.
- Collapsible sidebar.
- Top navigation.
- Breadcrumbs.
- Profile dropdown.
- Global search respecting permissions.
- Notification bell.
- Loading skeletons.
- Empty states.
- Confirmation dialogs.
- Form validation errors.
- Error boundaries.
- Subtle animations.
- Mobile-friendly interfaces.

Use shadcn/ui components.

Do not create unnecessary gradients or excessive animations.

Every button, dropdown, navigation item, filter and form must function.

All dashboard statistics must come from real database queries.

## 32. Analytics

Implement:

Faculty analytics:

- Daily teaching hours.
- Weekly teaching hours.
- Workload distribution.
- Availability.
- Idle gaps.
- Preference satisfaction.

Classroom analytics:

- Occupied periods.
- Available periods.
- Room utilization.
- Average seat occupancy.
- Laboratory utilization.

Student analytics:

- Teaching hours.
- Average timetable gaps.
- Elective participation.
- Registered credits.
- Multidisciplinary enrollment.

AI analytics:

- Generation duration.
- Solver status.
- Scheduled sessions.
- Hard constraint violations.
- Weighted penalty.
- Generation history.
- Timetable version comparison.

Define all metrics clearly.

Do not create fake analytics.

## 33. Import and Export

Support Excel and CSV bulk import for:

- Students.
- Faculty.
- Subjects.
- Rooms.
- Faculty allocations.
- Enrollments.

Import workflow:

1. Download template.
2. Upload file.
3. Validate file.
4. Parse rows.
5. Show preview.
6. Identify duplicates.
7. Show row-specific errors.
8. Confirm import.
9. Insert validated records using transactions.
10. Show import summary.

Export:

- Student timetable PDF.
- Faculty timetable PDF.
- Department timetable PDF.
- Complete timetable Excel.
- Faculty workload report.
- Classroom utilization report.
- Elective enrollment report.

Include institution logo, academic session, effective date and timetable version.

## 34. Complete Application Flow

    Admin Login
         |
    Institution Setup
         |
    Academic Session
         |
    Departments and Programs
         |
    Semesters and Sections
         |
    Create HOD Accounts
         |
    Create Faculty and Student Accounts
         |
    Create Subjects and Course Offerings
         |
    Faculty Allocation
         |
    Configure Classrooms and Labs
         |
    Configure Time Slots
         |
    Configure Academic Rules
         |
    Open Elective Registration
         |
    Students Select Multidisciplinary Subjects
         |
    HOD Approves Eligible Enrollments
         |
    Faculty Submit Availability
         |
    Finalize Scheduling Inputs
         |
    Generate AI Timetable
         |
    Validate Constraints
         |
    Admin Reviews Draft
         |
    Publish Timetable
         |
    Notify Users
         |
    Students View Personalized Timetables
         |
    Faculty View Teaching Timetables
         |
    Ongoing Rescheduling and Management

## 35. Development Seed Data

Create a realistic MySQL seed script.

Include:

- One sample institution.
- Four departments.
- Four academic programs.
- Multiple semesters and sections.
- Four HODs.
- Twenty faculty members.
- Two hundred students.
- Thirty subjects.
- Ten classrooms.
- Four laboratories.
- Eight multidisciplinary course offerings.
- Five working days.
- Seven teaching periods.

Create realistic cross-department enrollments.

Provide development-only demo accounts for all four roles.

Read credentials from development environment variables.

Do not enable demo accounts in production.

Ensure the primary demonstration dataset has a known feasible solution.

Create additional infeasible test datasets.

All demo timetables must be generated by the actual CP-SAT algorithm.

## 36. Testing

Implement unit, integration and browser end-to-end testing.

Test:

- Authentication for all four roles.
- Invalid credentials.
- Unauthorized dashboard access.
- Unauthorized API access.
- Password reset.
- Account activation.
- Inactive account restrictions.
- Cross-department access restrictions.
- SQL injection prevention.
- Database uniqueness constraints.
- Foreign key integrity.
- Transaction rollback.
- Concurrent enrollment capacity.
- Credit limits.
- Faculty allocation.
- Faculty availability.
- Room capacity.
- Room conflicts.
- Faculty conflicts.
- Student conflicts.
- Cross-department elective conflicts.
- Continuous laboratory sessions.
- Break restrictions.
- Locked sessions.
- Infeasible solver scenarios.
- Solver timeouts.
- Generation job recovery.
- Timetable publication.
- Personalized timetable retrieval.
- Manual editing.
- Automatic rescheduling.
- Dated timetable exceptions.
- Notifications.
- PDF export.
- Excel import and export.

Use Playwright for browser testing.

Use Pytest for AI engine testing.

Test all mandatory hard constraints independently.

## 37. Environment Configuration

Create .env.example.

Example variables:

    DATABASE_URL="mysql://timeai_user:password@localhost:3306/timeai"

    AUTH_SECRET="replace-with-secure-random-secret"

    APPLICATION_URL="http://localhost:3000"

    AI_ENGINE_URL="http://localhost:8000"

    AI_ENGINE_SECRET="replace-with-secure-service-secret"

    INITIAL_ADMIN_EMAIL="admin@example.com"

    INITIAL_ADMIN_PASSWORD="replace-with-secure-password"

    SMTP_HOST=""

    SMTP_PORT=""

    SMTP_USER=""

    SMTP_PASSWORD=""

Use separate credentials for development and production.

Do not commit actual secrets.

Use a dedicated MySQL application account instead of the root account.

## 38. Deployment

Provide Docker Compose services for:

- Next.js application.
- MySQL database.
- Python FastAPI service.
- Persistent AI worker.

Configure persistent MySQL storage.

Provide:

- Dockerfiles.
- Health checks.
- Database migration instructions.
- Seed commands.
- Development startup scripts.
- Production deployment instructions.
- Database backup and restore instructions.
- Error logging.

Next.js may be deployed to Vercel or a suitable Node.js hosting service.

MySQL may be deployed locally or to a managed MySQL provider.

The Python solver and persistent worker require hosting that supports long-running processes.

Do not run long CP-SAT optimization tasks inside short-lived serverless functions.

## 39. Documentation

Generate:

- README.md.
- Installation guide.
- MySQL setup guide.
- Prisma schema documentation.
- SQL database relationship documentation.
- API documentation.
- Role permission matrix.
- AI algorithm documentation.
- Constraint documentation.
- User manual.
- Deployment guide.
- Testing guide.
- Troubleshooting guide.

Create Mermaid diagrams for:

- System architecture.
- Use case diagram.
- Entity Relationship Diagram.
- Level 0 DFD.
- Level 1 DFD.
- Authentication sequence diagram.
- Elective enrollment flow.
- AI scheduling flowchart.
- Timetable publication flow.
- Rescheduling flow.

Provide clear explanations suitable for a B.Tech final-year project presentation and viva.

## 40. Development Order

Phase 1: Initialize Next.js.

Phase 2: Configure MySQL and Prisma.

Phase 3: Create relational database schema and migrations.

Phase 4: Implement secure authentication and authorization.

Phase 5: Implement admin onboarding.

Phase 6: Implement departments, programs and academic sessions.

Phase 7: Implement HOD, faculty and student management.

Phase 8: Implement subjects, offerings, enrollments and academic rules.

Phase 9: Implement classroom and time-slot management.

Phase 10: Implement multidisciplinary course selection.

Phase 11: Implement Python CP-SAT AI engine.

Phase 12: Integrate AI generation jobs with Next.js and MySQL.

Phase 13: Implement timetable visualization and publication.

Phase 14: Implement manual editing and intelligent rescheduling.

Phase 15: Implement analytics, notifications, imports and exports.

Phase 16: Perform security testing, integration testing and optimization.

Phase 17: Complete deployment and documentation.

## 41. Strict Development Rules

- Use MySQL only as the primary database.
- Use Prisma ORM.
- Do not install MongoDB or Mongoose.
- Do not create fake authentication.
- Do not create fake dashboard statistics.
- Do not create fake AI generation.
- Do not hardcode timetable results.
- Implement actual CP-SAT optimization.
- Implement real relational database relationships.
- Implement secure role-based permissions.
- Implement transactional enrollment and publication operations.
- Implement proper database migrations.
- Validate every generated timetable.
- Never silently violate hard constraints.
- Never publish invalid timetables.
- Keep institutional NEP-related rules configurable.
- Ensure all dashboards function.
- Ensure every button and form works.
- Provide proper loading and error states.
- Write clean, maintainable TypeScript and Python.
- Preserve working features while developing new modules.
- Do not leave unnecessary TODO placeholders.
- Do not claim unfinished or untested functionality works.

## 42. Final Acceptance Criteria

The project is complete when:

1. MySQL database is connected successfully.
2. Prisma migrations and seed scripts work.
3. Admin can log in.
4. Admin can create HOD, faculty and student accounts.
5. Every user accesses the correct dashboard.
6. Institutional academic data can be configured.
7. HOD can allocate subjects.
8. Faculty can submit availability.
9. Students can select multidisciplinary electives.
10. Enrollment approval works.
11. Credit and capacity restrictions work.
12. Admin can start AI timetable generation.
13. Actual CP-SAT solver executes.
14. Generated timetable satisfies all mandatory constraints.
15. Admin can validate and publish.
16. Students receive personalized timetables.
17. Faculty receive teaching schedules.
18. HODs receive department timetables.
19. Leave and rescheduling workflows function.
20. Notifications function.
21. PDF and Excel exports function.
22. Analytics reflect MySQL database records.
23. Infeasible scenarios display useful diagnostics.
24. Tests and production builds pass.

## 43. Final Execution Instruction

Start by inspecting the existing workspace.

Create an implementation plan and progress checklist.

Initialize the project using Next.js, TypeScript, Tailwind CSS and shadcn/ui.

Set up MySQL and Prisma ORM.

Generate the complete relational database schema and migrations.

Implement authentication and all four user roles.

Then develop every academic module in the specified order.

Implement the actual Python CP-SAT scheduling algorithm.

Connect the scheduling engine to the Next.js application.

Create functional dashboards and complete user workflows.

Run linting, type checking, tests and builds after each major phase.

Fix errors before continuing.

Do not stop after creating static dashboards or the initial project structure.

If external credentials are unavailable, provide configuration placeholders and a working local development alternative.

If a feature cannot be completed, document the exact blocker rather than pretending it works.

The final result must be a fully functional AI-Based Timetable Generation System using Next.js, MySQL, Prisma ORM and Python CP-SAT, suitable for a B.Tech final-year project and an educational institution pilot.
