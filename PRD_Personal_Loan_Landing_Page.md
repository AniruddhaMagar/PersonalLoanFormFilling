# Product Requirements Document: Personal Loan Lead Generation Landing Page

**Client:** Dynamic Financial Services | **Version:** 0.2 (Draft for client review) | **Date:** 15 December 2026 | **Source of truth:** Client project definition ("Personal Loan: Ads Landing Page")

**How to read this document.** Every statement is tagged with one of four statuses so nothing is silently promoted to a requirement:

| Tag | Meaning |
|---|---|
| **[CONFIRMED]** | Stated in the client document |
| **[RECOMMENDED]** | Engineering/product recommendation, needs approval |
| **[ASSUMPTION]** | Working assumption, unapproved |
| **[PENDING]** | Business decision required from client before it can be finalized |

Requirement IDs: FR (functional), NFR (non-functional), API, DB, AC (acceptance criteria), OQ (open question), AS (assumption), RK (risk).

## 1. Document Overview

### 1.1 Project name and client
Personal Loan Lead Generation Landing Page for **Dynamic Financial Services**.

### 1.2 Product description
A conversion-focused landing page for visitors arriving from online advertisements. It explains the personal loan offering, shows preliminary eligibility information, collects a short enquiry (name, mobile with OTP, employment type, net monthly income, city, consent), and redirects the customer to a separate Thank You page, after which the company's loan experts follow up by call and WhatsApp. **[CONFIRMED]**

### 1.3 Document purpose
To give UI/UX, frontend, backend, QA, DevOps, project management and client stakeholders a single, structured specification for design, estimation, build and acceptance.

### 1.4 Business context
Customers searching for personal loans have recurring questions: loan amount range, interest rate, collateral/guarantor needs, eligibility, documents, timelines and how to reach an expert. If the page does not answer these clearly, visitors leave without enquiring. **[CONFIRMED]**

### 1.5 Product objectives
1. Generate genuine personal loan enquiries from ad campaigns.
2. Convert ad visitors into identifiable, contactable leads.
3. Collect only the minimum data needed for preliminary assessment.
4. Reveal the customer's employment type, income and location to the expert team.
5. Build trust through transparent information and appropriate disclaimers.
6. Enable accurate conversion tracking through a separate Thank You URL.
7. Lay a foundation for future CRM and lender integrations.

### 1.6 Project scope summary
This is a **lead generation system**, not a loan origination system, banking platform, loan management system or lender portal. **[CONFIRMED]** Detailed scope is in Section 3.

## 2. Business Requirements

### 2.1 Business problem
Potential customers abandon generic finance pages when product, eligibility and process information is unclear or the enquiry process is long. The business needs one dedicated page that combines product information, eligibility guidance and a low-friction lead form.

### 2.2 Business objectives
| ID | Objective | Type |
|---|---|---|
| BO-01 | Generate genuine personal loan enquiries from advertising | Primary |
| BO-02 | Convert visitors into identifiable, contactable leads | Primary |
| BO-03 | Collect minimum information for preliminary lead assessment | Primary |
| BO-04 | Capture employment type, income and location | Primary |
| BO-05 | Enable loan experts to follow up | Primary |
| BO-06 | Improve visit-to-enquiry conversion rate | Primary |
| BO-07 | Build confidence through transparent information | Secondary |
| BO-08 | Reduce confusion on eligibility and documents | Secondary |
| BO-09 | Present a simple application journey | Secondary |
| BO-10 | Track successful lead submissions from ad traffic | Secondary |
| BO-11 | Establish a foundation for CRM and lender integrations | Secondary |

### 2.3 Business expectations
- The page communicates offers in a clear, trustworthy, professional and customer-friendly way.
- Friction during enquiry submission is minimal.
- The page never implies guaranteed approval or guaranteed disbursal within the advertised time. **[CONFIRMED]**
- Promotional claims (9.99% p.a., 24–48 hours disbursal) carry conditions and disclaimers. **[CONFIRMED]**

### 2.4 Target audience
Individuals in India seeking an unsecured personal loan, in two employment categories:

- **Salaried:** regular monthly salary from a private, public or other employer. Preliminary assessment considers net monthly income, employment stability, total experience, current-employer tenure, credit profile and city.
- **Self-employed:** earns from own business or profession. The form supports selection of this type, but eligibility conditions and document requirements are **not supplied [PENDING]**.

### 2.5 Customer pain points
| Pain point | How the product addresses it |
|---|---|
| Unsure of loan amount range and rates | Prominent hero and benefits content |
| Unsure about collateral/guarantor | Stated clearly: not required |
| Unsure whether they qualify | Eligibility criteria table with disclaimer |
| Unsure which documents are needed | Categorized document checklist |
| Unsure how long it takes | Five-step How It Works with timing disclaimers |
| No easy way to reach an expert | Short form, WhatsApp and call actions |

### 2.6 Business value
A measurable, ad-attributable stream of verified, consented leads for the loan expert team, with a basis to compute cost per lead and cost per qualified lead.

### 2.7 Success metrics and KPIs
KPIs are recommended by the client document; **targets are [PENDING]** and must be agreed along with reporting ownership.

| ID | KPI | Definition (recommended) |
|---|---|---|
| KPI-01 | Landing page visits | Unique sessions on the landing URL |
| KPI-02 | Form initiation rate | Sessions with first form interaction / visits |
| KPI-03 | Form completion rate | Successful submissions / form initiations |
| KPI-04 | OTP verification success rate | OTP verified / OTP requested |
| KPI-05 | Successfully submitted leads | Count of accepted leads (Thank You conversion) |
| KPI-06 | Valid and contactable leads | Leads reachable and meeting validity rules (rules [PENDING]) |
| KPI-07 | Lead conversion rate | Successful leads / visits |
| KPI-08 | Cost per lead | Ad spend / successful leads |
| KPI-09 | Cost per qualified lead | Ad spend / qualified leads (qualification definition [PENDING]) |
| KPI-10 | Callback completion rate | Leads called back within committed window / total leads (operational, depends on client CRM data) |
| KPI-11 | Lead-to-loan-application rate | Offline/CRM metric, depends on client data |

## 3. Product Scope

### 3.1 In-scope features [CONFIRMED]
| ID | Feature |
|---|---|
| SC-01 | Personal loan advertising landing page |
| SC-02 | Hero section with promotional information |
| SC-03 | Eligibility enquiry form (name, mobile, employment type, income, city, consent) |
| SC-04 | Salaried / self-employed selection via two large tappable buttons |
| SC-05 | Mobile number with OTP verification |
| SC-06 | Customer consent checkbox |
| SC-07 | "Check Now" CTA and submission flow |
| SC-08 | How It Works (five steps) |
| SC-09 | Eligibility criteria table |
| SC-10 | Documents Required (salaried checklist) |
| SC-11 | Separate Thank You page with dynamic first name |
| SC-12 | WhatsApp and Call Us actions |
| SC-13 | Thank You page conversion tracking |

### 3.2 Items needing client approval before inclusion [PENDING]
Backend APIs, database/lead storage, CRM integration, OTP vendor integration, ad pixel integrations, campaign attribution, lead management dashboard, admin access and lead export, document upload workflow, automated callback assignment, automated SMS/WhatsApp notifications.

**Engineering note [RECOMMENDED]:** Several of these are technically unavoidable for the confirmed scope. A lead cannot be "recorded" without a backend and storage, and OTP verification cannot work without an OTP provider. They are listed as *requiring approval of the specific choice*, not as optional.

### 3.3 Out of scope [CONFIRMED as undefined]
Loan approval; disbursement; lender-side submission APIs; real-time lender offers; EMI calculator; customer login/registration; customer dashboard; repayment management; application status tracking; internal employee dashboard; admin panel; document verification workflow; credit bureau integration; automated underwriting/credit scoring.

### 3.4 MVP scope [RECOMMENDED]
| Included in MVP | Notes |
|---|---|
| All items SC-01 to SC-13 | Confirmed scope |
| Backend lead-capture API and secure lead storage | Minimum needed to "record the enquiry" |
| OTP provider integration | Needed for mobile verification |
| Lead delivery to the business team | Mechanism [PENDING]: CRM push, email/secure notification, or protected export |
| Conversion tracking on Thank You URL | Platforms [PENDING] |

MVP excludes the dashboard, document upload, automated notifications and callback assignment unless the client approves them.

### 3.5 Potential future enhancements [RECOMMENDED]
CRM and lender integrations, lead management dashboard, EMI calculator, document upload with e-KYC, credit bureau integration, automated callback assignment, WhatsApp/SMS notifications, A/B testing, multilingual versions.

### 3.6 External dependencies
OTP/SMS provider, lead storage or CRM, ad platforms (Google Ads, Meta, Google Analytics, subject to client setup), hosting, WhatsApp number and phone number, Privacy Policy and Terms pages, client-supplied content (self-employed rules, callback commitment, branding). See Section 18.

## 4. User Personas and Roles

Only roles supported by the client document are defined as confirmed. No internal admin role is invented.

| Persona | Status | Goals | Expectations | Interactions |
|---|---|---|---|---|
| **Salaried applicant** | [CONFIRMED] | Learn if they can get a loan, know the rate, amount and documents, talk to an expert quickly | Quick, mobile-friendly form; clear eligibility and documents list | Reads page, completes form, verifies OTP, reaches Thank You page, receives call |
| **Self-employed applicant** | [CONFIRMED type; details PENDING] | Same as above for self-employed profile | Relevant eligibility and documents (not yet supplied) | Selects Self-employed, completes form |
| **Loan expert team (follow-up)** | [CONFIRMED as downstream actor] | Receive valid leads and call customers | Complete, accurate, consented lead data | Receives leads through a mechanism [PENDING]; no system UI defined |
| **Client stakeholders / ad managers** | [ASSUMPTION] | Monitor conversions and campaign results | Reliable conversion events | Use analytics and ad platforms |

**Not defined by the client [PENDING]:** admin users, lead managers, system operators and their permissions. If a lead interface is approved, roles and access control must be specified first (see API-005).

## 5. Complete User Journey

### 5.1 Primary flow (happy path)
| Step | Actor | Action | System behaviour |
|---|---|---|---|
| 1 | Customer | Sees a personal loan ad and clicks | Landing page loads with campaign parameters retained (UTM/click IDs, if approved) |
| 2 | Customer | Reads hero: "Need Funds? Get a Personal Loan of Up to ₹50 Lakh" | Form visible alongside hero |
| 3 | Customer | Enters name, selects employment type, enters income and city | Inline validation |
| 4 | Customer | Enters mobile and requests OTP | OTP sent via provider |
| 5 | Customer | Enters OTP | Verified status recorded with timestamp |
| 6 | Customer | Ticks consent checkbox | Consent text and policy version recorded |
| 7 | Customer | Clicks **Check Now** | Button locks; server-side validation; lead recorded once |
| 8 | System | Redirects to Thank You URL | First name displayed; conversion event fires once |
| 9 | Customer | Optionally taps Chat on WhatsApp or Call Us | Opens official channels |
| 10 | Loan expert | Calls customer within the committed window [PENDING] | Outside the system's scope |
| 11 | Lender | Performs own eligibility, verification, approval, disbursal | Outside the system's scope |

### 5.2 Alternate and unsuccessful flows
| ID | Scenario | Expected behaviour |
|---|---|---|
| UJ-A1 | Customer scrolls and reads content before the form | Sticky or repeated CTA scrolls back to the form [RECOMMENDED] |
| UJ-A2 | Customer phones the company instead of using the form | Supported by Step 1 of How It Works; phone number [PENDING] |
| UJ-E1 | Required field missing | Field-level error; submission blocked |
| UJ-E2 | Invalid mobile number | Inline error; OTP not sent |
| UJ-E3 | Wrong OTP | Error with retry; attempt limits [PENDING] |
| UJ-E4 | Expired OTP | Prompt to request a new OTP |
| UJ-E5 | OTP not received / delivery failure | Resend option subject to restrictions [PENDING] |
| UJ-E6 | Too many OTP requests | Temporary block with clear message |
| UJ-E7 | Consent not ticked | Submission blocked with message |
| UJ-E8 | Network or server failure on submit | Error message, entered data retained, safe retry without duplicate |
| UJ-E9 | Double-click on Check Now | Single lead created |
| UJ-E10 | Redirect to Thank You fails after lead accepted | Customer shown fallback confirmation; no duplicate on retry; conversion not double-counted |
| UJ-E11 | Customer abandons mid-form | No lead created, no conversion event. Partial-data capture is **not** approved and must not be done without client and privacy sign-off [PENDING] |
| UJ-E12 | Customer reloads or revisits Thank You page | No second conversion event; see FR-017 |

## 6. Detailed Functional Requirements

Each module lists its purpose, behaviour, inputs, validations, rules, outcomes, errors, dependencies and acceptance criteria. Error message copy is **[RECOMMENDED]** and subject to client approval. Anything not specified by the client is tagged **[PENDING]**.

### FR-001 Hero Section
| Attribute | Specification |
|---|---|
| Purpose | Immediately communicate the offer and prompt visitors to check eligibility |
| Description | Entry section of the landing page **[CONFIRMED]** |
| Content **[CONFIRMED]** | Main heading: "Need Funds? Get a Personal Loan of Up to ₹50 Lakh". Supporting heading: "Unsecured loans from ₹50,000 to ₹50 Lakh. No collateral, no guarantor, and a simple paperless process." Promo points: loans from ₹50,000 to ₹50 Lakh; interest from 9.99% p.a.; disbursal in as little as 24–48 hours after verification |
| User interaction | Reads content; uses the adjacent form without scrolling the full page |
| System behaviour | Renders heading, supporting text, promo points and the eligibility form side by side on desktop/tablet-landscape; form directly follows hero content on mobile **[RECOMMENDED]** |
| Business rules | Interest rate and disbursal claims must display conditions/disclaimers (text [PENDING]). No wording implying guaranteed approval or guaranteed disbursal timing |
| Success | Hero and form visible in the first viewport on desktop; form reachable by a visible CTA on mobile |
| Failure | Content fails to render: see NFR error handling |
| Dependencies | Client-approved disclaimer text; brand assets [PENDING] |
| **AC-001** | *Given* a visitor opens the page, *when* it loads, *then* the exact approved heading, supporting heading and three promo points are shown and the form is visible without navigating to another section on desktop |
| **AC-002** | *Given* the hero shows 9.99% p.a. and 24–48 hours, *then* an adjacent disclaimer states that rate, approval, amount, tenure and disbursal depend on the lender's assessment |

### FR-002 Loan Benefits and Promotional Content
| Attribute | Specification |
|---|---|
| Purpose | Build confidence with transparent product information |
| Description | Section presenting product parameters **[CONFIRMED]**: minimum ₹50,000; maximum ₹50,00,000; starting rate 9.99% p.a.; no collateral; no guarantor; simple paperless process; disbursal as little as 24–48 hours after verification |
| System behaviour | Static content block, text-first, readable on all breakpoints |
| Business rules | Display "starting from" and "as little as" wording; never present them as fixed. Lender relationship and the company's role (facilitator, sourcing partner, direct lender, other) **must be confirmed before disclosures are finalized [PENDING]** |
| Failure conditions | Content contradicting source values (e.g., wrong amount) |
| Dependencies | Final disclosure/disclaimer copy; compliance review |
| **AC-003** | *Given* the promotional section, *then* every value matches the Section 4 table of the client document exactly |
| **AC-004** | *Given* any promotional claim, *then* no text states or implies guaranteed approval |

### FR-003 Eligibility Enquiry Form (container)
| Attribute | Specification |
|---|---|
| Purpose | Capture the minimum data to start a personal loan enquiry |
| Fields **[CONFIRMED]** | Full Name; Mobile Number (+91, with OTP verification); Employment Type (Salaried / Self-employed); Net Monthly Income (₹); City; Consent checkbox; primary CTA "Check Now" |
| Required vs optional | All six inputs are required [RECOMMENDED; the client document implies this but does not state it for every field] |
| User interaction | Fill fields in order; verify mobile; accept consent; submit |
| System behaviour | Client-side validation for fast feedback; **authoritative server-side validation** on submit; submission only after OTP is verified (server-confirmed) |
| Success | Lead accepted, redirect to Thank You page |
| Failure | Any validation, OTP, network or server failure leaves the user on the form with data retained and a specific error |
| Dependencies | FR-004 to FR-011, API-001 to API-003 |
| **AC-005** | *Given* the page, *then* the form contains exactly the six confirmed inputs and a "Check Now" button with clear, descriptive labels |
| **AC-006** | *Given* any invalid or empty required field, *when* the user submits, *then* no lead is created and each invalid field shows its error |

### FR-004 Full Name
| Attribute | Specification |
|---|---|
| Purpose | Identify the customer; supply first name for the Thank You page |
| Input type | Text **[CONFIRMED]** |
| Validation | Required; empty or invalid input rejected **[CONFIRMED]** |
| Recommended rules **[RECOMMENDED / PENDING]** | Trim leading/trailing spaces; 2–80 characters; letters (including Unicode letters), spaces, apostrophes, hyphens and full stops; reject digits-only, HTML/script content and repeated-character junk. Whether to require a surname (two words) is a business decision [PENDING] |
| First-name derivation | First whitespace-separated token, title-cased for display only; stored name remains as entered **[RECOMMENDED]** |
| Error message | "Please enter your full name." / "Name can contain only letters, spaces, apostrophes and hyphens." |
| **AC-007** | *Given* an empty name, *when* submitting, *then* the error appears and submission is blocked |
| **AC-008** | *Given* "<script>alert(1)</script>", *then* it is rejected client- and server-side and never rendered unescaped |
| **AC-009** | *Given* "Anita Rao", *then* the Thank You page shows "Anita" |

### FR-005 Mobile Number Entry and Validation
| Attribute | Specification |
|---|---|
| Purpose | Primary contact number; basis for OTP |
| Input | Country code +91 shown and fixed **[CONFIRMED]**; numeric input mode on mobile |
| Recommended format **[RECOMMENDED]** | 10 digits starting with 6, 7, 8 or 9 (standard Indian mobile numbering); strip spaces, hyphens and an entered +91/0 prefix; store as E.164 (+91XXXXXXXXXX) |
| Validation | Required; format check before OTP is requested; re-validated server-side |
| Behaviour | Editing the number after verification **invalidates** verification and requires a new OTP |
| Error message | "Enter a valid 10-digit Indian mobile number." |
| Pending | Whether non-Indian numbers are excluded (assumed yes) and whether disposable/test number rules apply |
| **AC-010** | *Given* "12345", *then* the Send OTP action is disabled or rejected with the error and no OTP request is made |
| **AC-011** | *Given* a verified number, *when* the user changes a digit, *then* the verified state resets |

### FR-006 OTP Verification
| Attribute | Specification |
|---|---|
| Purpose | Confirm the customer controls the number **[CONFIRMED functional need]** |
| Flow | User taps "Send OTP" → provider sends OTP by SMS → user enters it → server verifies → verified status and timestamp recorded |
| Behaviour | Clear UI states: idle, sending, sent (with countdown), verifying, verified, failed, expired, blocked |
| Provider, expiry, resend limits, attempt limits | **[PENDING]** to be finalized in technical discovery **[CONFIRMED as undecided]** |
| Recommended defaults for approval **[RECOMMENDED]** | 6-digit numeric OTP; expiry 5 minutes; resend cooldown 30–60 seconds; max 3 resends per number per 30 minutes; max 5 wrong attempts per OTP; OTP stored hashed, single-use; per-IP and per-number rate limits |
| Success | Number marked "verified" with timestamp; UI shows a clear verified indicator and locks the number field |
| Failure | Incorrect OTP, expired OTP, delivery failure, resend limit hit, provider outage |
| Error messages **[RECOMMENDED]** | "The OTP you entered is incorrect." / "This OTP has expired. Please request a new one." / "We couldn't send the OTP. Please try again." / "Too many attempts. Please try again after [time]." |
| Dependencies | OTP/SMS provider (including Indian DLT sender and template registration where applicable [PENDING]), API-001, API-002 |
| **AC-012** | *Given* a valid number, *when* Send OTP is tapped, *then* an OTP request is made once and a resend countdown starts |
| **AC-013** | *Given* a correct unexpired OTP, *when* verified, *then* the UI shows "verified" and the server records the verification with a timestamp |
| **AC-014** | *Given* a wrong OTP, *then* the incorrect-OTP message shows and the attempt counter increments |
| **AC-015** | *Given* an expired OTP, *then* verification fails with the expiry message and the user can request a new OTP |
| **AC-016** | *Given* resend limits are exceeded, *then* further sends are refused with the restriction message |
| **AC-017** | *Given* an unverified number, *when* Check Now is clicked, *then* submission is blocked and the user is prompted to verify |

### FR-007 Employment Type Selection
| Attribute | Specification |
|---|---|
| Purpose | Classify the customer as Salaried or Self-employed |
| Input | Two large, easily tappable buttons; only one selectable at a time; selected state visually distinct **[CONFIRMED]** |
| Default | No pre-selected value [RECOMMENDED] so selection is a conscious choice |
| Behaviour | Selecting one deselects the other; value submitted as an enumerated value (`salaried` / `self_employed`) |
| Accessibility | Implemented as a radio group (or equivalent ARIA) with keyboard focus, visible focus ring and minimum 44×44 px touch targets [RECOMMENDED] |
| Validation | Required |
| Error message | "Please select your employment type." |
| Pending | Whether the Self-employed choice changes the income label, eligibility messaging or document list shown on the page |
| **AC-018** | *Given* no selection, *when* submitting, *then* the error shows |
| **AC-019** | *Given* Salaried is selected, *when* Self-employed is tapped, *then* only Self-employed is selected |
| **AC-020** | *Given* a mobile viewport, *then* each button has a touch target of at least 44 px height |

### FR-008 Net Monthly Income Input
| Attribute | Specification |
|---|---|
| Purpose | Preliminary financial assessment |
| Input | Numeric, in Indian Rupees (₹) **[CONFIRMED]** |
| Validation | Valid positive monetary amount **[CONFIRMED]** |
| Pending decisions | Minimum accepted value; maximum sanity cap; whole rupees or decimals; whether income below the typical ₹25,000 threshold is accepted as a lead or shown a message. The page must not reject or discourage low incomes unless the client decides so |
| Recommended rules **[RECOMMENDED]** | Digits only, whole rupees, up to 9 digits; strip commas; display in Indian digit grouping (e.g., 1,25,000) as the user types; reject 0, negative, non-numeric; store as integer rupees |
| Error messages | "Enter your net monthly income in rupees." / "Enter a valid amount greater than 0." |
| **AC-021** | *Given* "abc", "0" or "-500", *then* an error shows and submission is blocked |
| **AC-022** | *Given* "125000", *then* it displays as 1,25,000 and is submitted as 125000 |

### FR-009 City Input
| Attribute | Specification |
|---|---|
| Purpose | Capture location; eligibility and lender availability may vary by city **[CONFIRMED]** |
| Input type | **[PENDING]**: free text, autocomplete or predefined list (to be decided in implementation planning) |
| Recommendation **[RECOMMENDED]** | Autocomplete over a curated list of Indian cities, with a free-text fallback so customers in smaller towns are not blocked. This improves data quality while protecting conversion |
| Validation | Required; 2–60 characters; letters, spaces, hyphens, full stops; no markup |
| Error message | "Please enter your city." |
| Dependencies | City list source (if used); client decision on serviceable cities |
| **AC-023** | *Given* an empty city, *then* the error shows and submission is blocked |
| **AC-024** | *Given* the user types "Pun", *then* matching suggestions appear (if autocomplete is approved) and selecting one fills the field |

### FR-010 Consent Management
| Attribute | Specification |
|---|---|
| Purpose | Capture explicit, auditable permission for contact **[CONFIRMED]** |
| Exact consent text **[CONFIRMED]** | "I agree to be contacted by Dynamic Financial Services by call, SMS, WhatsApp and email, and accept the Privacy Policy and Terms." |
| Behaviour | Unchecked by default; user must actively tick; Privacy Policy and Terms are working links that open without losing form data (new tab) |
| System behaviour | On submit, the server stores: consent flag, exact consent text version shown, policy/terms version, timestamp, and the lead identifier. IP address and user agent capture **[PENDING, privacy review]** |
| Validation | Required |
| Error message | "Please accept the consent to continue." |
| Dependencies | Published Privacy Policy and Terms URLs [PENDING]; final retention policy [PENDING] |
| **AC-025** | *Given* the checkbox unticked, *when* submitting, *then* submission is blocked with the message |
| **AC-026** | *Given* an accepted lead, *then* the stored record contains consent = true, the consent text/version and a timestamp |
| **AC-027** | *Given* the consent text, *then* it matches the client wording exactly |

### FR-011 Form Submission and Lead Processing
| Attribute | Specification |
|---|---|
| Purpose | Validate and record the enquiry, then redirect |
| Flow **[CONFIRMED]** | Enter info → validate → OTP verification → consent → Check Now → submit to backend → backend validates and processes → enquiry recorded → redirect to Thank You page |
| Button behaviour | On click: immediately disabled with loading indicator ("Checking…"); re-enabled only on a failure |
| Duplicate prevention **[CONFIRMED need; method RECOMMENDED]** | Client-generated idempotency key per submission attempt; server rejects/merges repeats; additional rule for same verified mobile within a time window (window and merge-versus-reject policy **[PENDING]**) |
| Feedback required **[CONFIRMED]** | Missing information, invalid mobile, incorrect OTP, expired OTP, resend restrictions, submission failures, network/server errors, success |
| Success | Lead stored with status `accepted`; response returns a short-lived, non-guessable confirmation token for the Thank You page |
| Failure | Entered data preserved; retry permitted without creating a duplicate lead |
| Dependencies | API-003, database, lead delivery mechanism [PENDING] |
| **AC-028** | *Given* all fields valid and OTP verified, *when* Check Now is clicked, *then* exactly one lead is stored and the user is redirected to the Thank You URL |
| **AC-029** | *Given* five rapid clicks on Check Now, *then* only one lead is created |
| **AC-030** | *Given* the server returns an error, *then* the form stays populated, an error shows, and the button re-enables |
| **AC-031** | *Given* the network drops during submit, *when* the user retries, *then* no duplicate lead is created |

### FR-012 How It Works
| Attribute | Specification |
|---|---|
| Purpose | Explain the process in five steps so customers understand what happens next |
| Content **[CONFIRMED]** | **Step 1 Share Your Details:** fill the short form (about two minutes) or contact the company by phone. **Step 2 Check Eligibility:** company reviews income, employment and credit profile; suitable lenders are shortlisted. **Step 3 Choose Your Offer:** compare interest rate, tenure, monthly EMI, processing fees. **Step 4 Submit Documents:** KYC and income documents submitted securely online; Aadhaar-based e-KYC supported by most lenders. **Step 5 Approval and Disbursal:** lender verifies, approves and credits the bank account; many lenders disburse within 24–48 hours after verification, subject to lender policy |
| Business rules | Page must clearly state that approval and disbursal are controlled by the lender. Steps 3–4 describe a post-enquiry journey; the page must **not** imply that offers are compared or documents uploaded on this page |
| Pending | Where document submission happens (this site vs lender/other platform); whether "about two minutes" is approved wording; phone number for Step 1 |
| Layout | Numbered, sequential presentation; vertical on mobile, horizontal or grid on desktop [RECOMMENDED] |
| **AC-032** | *Given* the section, *then* exactly five steps appear in the specified order with the client text |
| **AC-033** | *Given* Step 5, *then* the lender-controlled disclaimer is visible |

### FR-013 Personal Loan Eligibility Criteria
| Attribute | Specification |
|---|---|
| Purpose | Give preliminary, informational eligibility guidance |
| Content **[CONFIRMED]** | Structured table: Age 21–58 years at loan maturity; Net monthly income usually ₹25,000 or more; Total work experience at least 1 year; Current employment at least 6 months with current employer; Credit score 700+ preferred; Better interest rate profile 750+ often gets the best rates; Residency: resident Indian citizen |
| Business rules | Must state these are common requirements and each lender has its own criteria; must not be treated as an automatic approval decision or universally applicable rule |
| Pending | Whether the table applies to both salaried and self-employed; self-employed-specific criteria |
| Behaviour | Static, no calculation or decision logic on this page |
| **AC-034** | *Given* the section, *then* a table with the seven client rows and an adjacent disclaimer is displayed |
| **AC-035** | *Given* the page, *then* no feature auto-qualifies or rejects a user based on these values |

### FR-014 Documents Required
| Attribute | Specification |
|---|---|
| Purpose | Let customers prepare documents in advance |
| Content **[CONFIRMED, salaried only]** | **Identity proof:** PAN card (mandatory), Aadhaar card, Passport, Voter ID. **Address proof:** Aadhaar card, Driving licence, Passport, recent utility bill within last three months. **Income proof:** last three months' salary slips; Form 16 or latest ITR. **Bank statements:** last three to six months, showing salary credits |
| Presentation | Categorized checklist, easy to read **[CONFIRMED]** |
| Gap | **Self-employed document requirements are missing [PENDING]**. Until supplied, the section must label the list "For salaried applicants" and must not present it as applying to everyone |
| Behaviour | Informational only; no upload on this page |
| **AC-036** | *Given* the section, *then* four categories with all listed items appear, PAN marked mandatory |
| **AC-037** | *Given* self-employed content is not yet supplied, *then* the list is explicitly labelled for salaried applicants |

### FR-015 Thank You Page
| Attribute | Specification |
|---|---|
| Purpose | Confirm submission and explain what happens next |
| URL | Separate, dedicated URL **[CONFIRMED]**; exact path [PENDING] (e.g., /thank-you) |
| Heading **[CONFIRMED]** | "Thank You, [First name]! We've Received Your Request." First name populated dynamically from the enquiry |
| Message **[CONFIRMED structure; values PENDING]** | "Our loan expert will call you within [VERIFY: 15 minutes] during working hours ([hours]). Please keep your phone handy and have your PAN and latest salary slip ready." The 15-minute value and working hours must **not** be published until client-approved |
| Data passing [RECOMMENDED] | First name retrieved server-side via the confirmation token (not in the URL query string, to avoid exposing personal data in URLs, browser history and ad-platform referrers) |
| Direct access | If opened without a valid token: show a neutral generic page (no name, no conversion event) and a link back to the landing page |
| Contact actions | See FR-016 |
| Dependencies | Client-approved callback commitment and working hours |
| **AC-038** | *Given* a lead accepted for "Anita Rao", *then* the heading reads "Thank You, Anita! We've Received Your Request." |
| **AC-039** | *Given* the callback value and hours are not yet approved, *then* the page must not show "15 minutes" or any placeholder such as "[VERIFY" to the public |
| **AC-040** | *Given* a visit with no valid token, *then* no name is shown and no conversion event fires |

### FR-016 WhatsApp and Call Integration
| Attribute | Specification |
|---|---|
| Purpose | Let the customer connect with the company immediately |
| Actions **[CONFIRMED]** | "Chat on WhatsApp" opens the company's official WhatsApp channel; "Call Us" initiates a call to the official business number |
| Implementation [RECOMMENDED] | WhatsApp click-to-chat link (wa.me/<number>?text=<prefilled>); Call Us as a tel: link with E.164 number. On desktop, tel: may not work, so show the number as visible text as well |
| Pending | Official WhatsApp number, phone number, prefilled message text, whether WhatsApp Business API is used, whether the call/WhatsApp clicks are tracked as secondary events |
| Failure | Device cannot handle the link: show the number as copyable text |
| **AC-041** | *Given* the Thank You page on mobile, *when* Call Us is tapped, *then* the dialer opens with the client-supplied number |
| **AC-042** | *Given* Chat on WhatsApp is tapped, *then* WhatsApp opens to the official number with the approved prefilled message |
| **AC-043** | *Given* a desktop browser, *then* the number is visible and the WhatsApp link opens WhatsApp Web/Desktop |

### FR-017 Advertising Conversion Tracking
| Attribute | Specification |
|---|---|
| Purpose | Count only genuine accepted leads as conversions |
| Requirement **[CONFIRMED]** | Thank You page has a separate URL; the conversion event is a successfully accepted lead; distinguish from visits, form interactions, incomplete submissions, failed OTPs and failed submissions; never count failed or duplicate submissions |
| Platforms | **[PENDING]**: Google Ads, Meta Pixel and Google Analytics are candidates, subject to the client's ad setup and consent requirements |
| Behaviour [RECOMMENDED] | Fire the conversion tag on the Thank You page once per accepted lead, keyed by lead ID/transaction ID so ad platforms deduplicate; use `sessionStorage`/server flag so a refresh or revisit does not refire; no personal data (name, phone, income) sent to ad platforms |
| Consent for tags | Tags load according to the client's cookie/consent policy [PENDING] |
| Dependencies | Ad account IDs, conversion labels, tag manager access |
| **AC-044** | *Given* an accepted lead, *when* the Thank You page loads, *then* exactly one conversion event fires with the lead's transaction ID |
| **AC-045** | *Given* the page is refreshed or revisited, *then* no additional conversion event fires |
| **AC-046** | *Given* a failed OTP or failed submission, *then* no conversion event fires |

## 7. Form Validation and Business Rules

| Field | Required | Format / rule | Status | Error behaviour |
|---|---|---|---|---|
| Full name | Yes | 2–80 chars, letters/spaces/apostrophes/hyphens, trimmed | Required: CONFIRMED; rules: RECOMMENDED | Inline on blur and submit |
| Mobile | Yes | +91 fixed; 10 digits starting 6–9 | Format: RECOMMENDED | Inline; blocks OTP |
| OTP | Yes (verified status) | 6 digits, numeric | Existence: CONFIRMED; length: RECOMMENDED | Inline near OTP field |
| Employment type | Yes | One of two enumerated values | CONFIRMED | Inline |
| Net monthly income | Yes | Positive integer rupees; min/max PENDING | Positive amount: CONFIRMED | Inline |
| City | Yes | 2–60 chars; input method PENDING | Required: CONFIRMED | Inline |
| Consent | Yes | Must be ticked | CONFIRMED | Inline |

### 7.1 OTP rules
| Rule | Recommended value (for approval) | Status |
|---|---|---|
| OTP length | 6 digits | PENDING |
| Expiry | 5 minutes | PENDING |
| Resend cooldown | 30–60 seconds | PENDING |
| Max resends | 3 per number per 30 minutes | PENDING |
| Max wrong attempts | 5 per OTP, then invalidate | PENDING |
| Verified-state validity | Verification valid for the current submission session (e.g., 15 minutes) | PENDING |
| Lockout | 30-minute temporary block after limits | PENDING |

### 7.2 Duplicate lead prevention
| Rule | Status |
|---|---|
| Idempotency key on every submit; repeated identical request returns the original result | RECOMMENDED |
| UI button disabled while request is in flight | RECOMMENDED |
| Same verified mobile re-submitting within a defined window: merge, reject or accept as new | PENDING (window and policy) |
| Duplicate submissions must not trigger a second conversion event | CONFIRMED need |

### 7.3 Submission button behaviour
"Check Now" is the primary CTA **[CONFIRMED]**. It stays visibly enabled for usability and shows field errors on click if the form is invalid [RECOMMENDED], enters a loading state on valid submit, and cannot trigger a second request while loading.

## 8. Technical Requirements

The client document specifies **no** technology stack, backend, database, CRM, OTP vendor, hosting or analytics platform. Everything below is a **[RECOMMENDATION]** unless marked otherwise.

| ID | Area | Recommendation and rationale | Status |
|---|---|---|---|
| TR-001 | Frontend architecture | React is the confirmed frontend library (stakeholder decision, 15 December 2026). Recommended setup: React 18 with TypeScript, built with Vite and routed with React Router, with the landing page served from a CDN. Rationale: ad landing pages are judged on load speed and Core Web Vitals, which affect ad quality scores and conversion, so keep the bundle small, split code by route and avoid heavy UI libraries. Next.js (React) is an acceptable alternative if server rendering is wanted; the build framework is pending approval. Details in Section 8.2 | RECOMMENDED |
| TR-002 | Page structure | Two React Router routes: landing page (/) and Thank You page (separate URL, mandatory). The host must serve the Thank You path directly (pre-rendered file or a rewrite to index.html) so it works on refresh and for ad-platform conversion checks. Privacy Policy and Terms as separate routes or client-hosted URLs | Thank You URL: CONFIRMED |
| TR-003 | Backend architecture | Small stateless API service (REST over HTTPS, JSON) behind an API gateway/WAF. Rationale: the scope is lead capture and OTP only; a lightweight service is cheaper and easier to secure than a monolith | RECOMMENDED |
| TR-004 | API layer | REST endpoints for OTP send, OTP verify, lead submit, confirmation lookup; optional protected lead retrieval (Section 9) | RECOMMENDED |
| TR-005 | Database | Relational database (e.g., PostgreSQL). Rationale: structured, relational, auditable data (lead, consent, OTP records) with constraints and unique indexes for duplicate prevention. Encryption at rest | RECOMMENDED |
| TR-006 | OTP integration | Integrate a reputable SMS/OTP provider through a provider-agnostic adapter so the vendor can change. Must support Indian DLT compliance if applicable. Server generates/verifies OTPs, or delegates to a verification service | Vendor: PENDING |
| TR-007 | CRM / lead delivery | No CRM is specified. Do **not** assume a CRM API exists. Build lead storage first; add an outbound delivery adapter (CRM API, webhook, email/secure notification or authenticated export) once the client names the destination | Destination: PENDING |
| TR-008 | Lead management | The client has not asked for a dashboard or admin panel. MVP: leads available to the authorized team via the approved delivery mechanism only. Dashboard is a separate approval item | PENDING |
| TR-009 | WhatsApp integration | Click-to-chat link only (no WhatsApp Business API) unless the client requests automated messaging | RECOMMENDED |
| TR-010 | Telephone integration | tel: link to the client-supplied number | RECOMMENDED |
| TR-011 | Analytics | Tag manager-based setup so campaign tags can be changed without redeployment; platforms depend on the client's ad accounts | PENDING |
| TR-012 | Conversion tracking | Conversion tag only on the Thank You page; transaction ID = lead ID (see FR-017) | Separate URL: CONFIRMED |
| TR-013 | Hosting and deployment | Cloud hosting in an Indian region is recommended to support data-localization expectations for financial/personal data (to be confirmed by compliance). CDN for static assets, HTTPS only, separate dev/staging/production, CI/CD pipeline with automated tests, secrets in a managed vault | RECOMMENDED / compliance PENDING |
| TR-014 | Bot protection | CAPTCHA or invisible bot-scoring on OTP send and lead submit, plus honeypot and rate limiting | RECOMMENDED |

### 8.1 Reference architecture (logical)
Visitor browser → CDN/WAF → Landing page and Thank You page (static) and API service → database; API service → OTP provider; API service → lead delivery adapter (CRM/webhook/email, PENDING); browser → tag manager → ad platforms (Thank You page only).

### 8.2 React frontend requirements

React is the confirmed frontend library. The items below are **[RECOMMENDED]** implementation requirements for approval; the library choice itself is **[CONFIRMED]**.

| ID | Area | Requirement |
|---|---|---|
| FE-001 | Stack | React 18 with TypeScript, Vite build, React Router for the two routes. Next.js is the alternative if server rendering is approved |
| FE-002 | Component structure | `HeroSection`, `BenefitsSection`, `EnquiryForm` (with `EmploymentToggle`, `MobileOtpField`, `ConsentCheckbox`), `HowItWorks`, `EligibilityTable`, `DocumentsChecklist`, `ThankYouPage`, `ContactActions`, plus shared `Button`, `Field` and `Footer` components |
| FE-003 | Form state and validation | Controlled components; validation rules from Section 7 kept in one shared module and reused by every field; a form library (for example React Hook Form with Zod) is optional and needs no client approval |
| FE-004 | API client | One module wrapping the fetch calls to API-001 to API-004; generates the idempotency key per submission attempt; maps API error codes to the Section 15 messages; runs against a mock in development until the backend exists |
| FE-005 | Configuration | All client-supplied values (phone, WhatsApp number and message, callback wording, policy links, consent text, policy version) in one config file or environment variables, so pending items change without touching components |
| FE-006 | Routing and hosting | Static hosting with a CDN. The Thank You route must resolve on direct load and refresh. It reads the first name through API-004 and shows a generic confirmation when the token is missing or invalid |
| FE-007 | Analytics in a React app | Route changes do not reload the page, so send `page_view` events on each route change. Fire the conversion once per lead, guarded by a stored flag and the lead ID as transaction ID (FR-017) |
| FE-008 | Performance | Code-split by route; lazy-load sections below the first screen; self-host or preload fonts with a fallback stack; keep the production bundle within the Section 12 page-weight target |
| FE-009 | Accessibility | Semantic markup, `eslint-plugin-jsx-a11y` in CI, focus moved to the first error on failed submit, ARIA live region for OTP and error messages |
| FE-010 | Testing | Vitest and React Testing Library for components and validation; Playwright or Cypress for the full journey including OTP, duplicate-click and Thank You revisit cases |
| FE-011 | No-script and failure states | A `noscript` notice with the phone number; an error boundary that shows a contact fallback if the app fails to render |
| FE-012 | Environments | Separate development, staging and production builds through environment variables; no secrets in the browser bundle |

## 9. API Requirements

All APIs are **[RECOMMENDED]**; none is specified by the client. All use HTTPS, JSON, UTF-8, and a common error envelope: `{ "success": false, "error": { "code": "STRING", "message": "STRING", "fields": { } } }`.

### API-001 Send OTP
| Item | Specification |
|---|---|
| Purpose | Generate and send an OTP to a mobile number |
| Method / path | POST /api/v1/otp/send |
| Auth | Public endpoint, protected by bot check, rate limits and per-number/IP throttling |
| Request body | `mobile` (string, required, 10 digits, normalized to +91), `captchaToken` (string, if enabled) |
| Validation | Mobile format; throttling; cooldown since last send |
| Success (200) | `{ "success": true, "otpRequestId": "uuid", "expiresInSeconds": 300, "resendAfterSeconds": 30 }` |
| Errors | 400 `INVALID_MOBILE`; 429 `OTP_RATE_LIMITED` (with `retryAfterSeconds`); 502 `OTP_PROVIDER_FAILURE`; 403 `CAPTCHA_FAILED`; 500 `INTERNAL_ERROR` |
| External dependency | OTP/SMS provider |
| Notes | Response must not reveal whether the number already exists as a lead; never return the OTP |

### API-002 Verify OTP
| Item | Specification |
|---|---|
| Purpose | Validate the entered OTP |
| Method / path | POST /api/v1/otp/verify |
| Auth | Public; throttled |
| Request body | `otpRequestId` (uuid), `mobile`, `otp` (string, 6 digits) |
| Success (200) | `{ "success": true, "verificationToken": "signed short-lived token", "verifiedAt": "ISO-8601" }` |
| Errors | 400 `INVALID_OTP`; 410 `OTP_EXPIRED`; 429 `OTP_ATTEMPTS_EXCEEDED`; 404 `OTP_REQUEST_NOT_FOUND`; 500 `INTERNAL_ERROR` |
| Notes | Token bound to the mobile number, single use, expires (e.g., 15 minutes) |

### API-003 Submit Lead
| Item | Specification |
|---|---|
| Purpose | Validate and record the enquiry |
| Method / path | POST /api/v1/leads |
| Headers | `Idempotency-Key: <uuid>` (required) |
| Auth | Public; requires a valid `verificationToken`; bot check |
| Request body | `fullName`, `mobile`, `employmentType` (`salaried` / `self_employed`), `netMonthlyIncome` (integer), `city`, `consent` (boolean true), `consentTextVersion`, `policyVersion`, `verificationToken`, optional `attribution` (utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid, fbclid, landing_url, referrer; subject to approval) |
| Validation | All Section 7 rules re-checked server-side; token valid for this mobile; consent true; duplicate rule |
| Success (201, or 200 on idempotent replay) | `{ "success": true, "leadId": "uuid", "confirmationToken": "opaque", "redirectUrl": "/thank-you" }` |
| Errors | 400 `VALIDATION_FAILED` (with `fields`); 401 `OTP_NOT_VERIFIED`; 409 `DUPLICATE_LEAD` (if reject policy chosen); 422 `CONSENT_REQUIRED`; 429 `RATE_LIMITED`; 500 `INTERNAL_ERROR` |
| External dependency | Database; lead delivery adapter (asynchronous so delivery failure does not lose or fail the lead) |

### API-004 Confirmation Lookup (for Thank You page)
| Item | Specification |
|---|---|
| Purpose | Return the first name and conversion transaction ID for the Thank You page |
| Method / path | GET /api/v1/leads/confirmation (token sent in a header or HTTP-only cookie, not in the URL) |
| Success (200) | `{ "firstName": "Anita", "transactionId": "leadId" }` |
| Errors | 401 `INVALID_OR_EXPIRED_TOKEN` (page shows generic confirmation without name or conversion) |
| Notes | Returns no phone, income or city |

### API-005 Lead Retrieval (conditional)
| Item | Specification |
|---|---|
| Applicability | **Only if** the client approves an authorized lead management interface or export. Not part of confirmed scope [PENDING] |
| Method / path | GET /api/v1/admin/leads (filters: date range, status, campaign; pagination) |
| Auth | Authenticated and role-based; roles to be defined by the client (none are specified); audit log of every access |
| Response | Paginated list of leads; PII masked by default |
| Errors | 401, 403, 400, 500 |

## 10. Database Requirements

All entities are **[RECOMMENDED]**. Field names are suggested; the client-confirmed data fields are marked **C**, recommended system metadata (explicitly described by the client as engineering recommendations) is marked **R**, and fields needing client confirmation are marked **P**.

### 10.1 Entity overview and relationships
A **Lead** is the central record. A Lead has one **Customer** snapshot (data as submitted), one **Consent record**, and is linked to one verified **OTP verification**. A Lead has zero or one **Attribution** record and many **Lead status history** entries. Because there is no customer login, a customer is not a persistent account; the Customer fields can live on the Lead table (an equivalent, simpler design).

### 10.2 leads
| Field | Type | Constraints | Tag |
|---|---|---|---|
| id | UUID | PK | R |
| full_name | VARCHAR(80) | NOT NULL | C |
| mobile_e164 | VARCHAR(13) | NOT NULL, indexed | C |
| mobile_verified | BOOLEAN | NOT NULL | C |
| employment_type | ENUM(salaried, self_employed) | NOT NULL | C |
| net_monthly_income | INTEGER | NOT NULL, > 0 | C |
| city | VARCHAR(60) | NOT NULL | C |
| consent_given | BOOLEAN | NOT NULL, must be true | C |
| status | ENUM(accepted, delivered, delivery_failed, invalid, duplicate) | NOT NULL | R |
| idempotency_key | UUID | UNIQUE | R |
| source | VARCHAR(50) | NULL | R |
| created_at | TIMESTAMP (UTC) | NOT NULL | C |
| updated_at | TIMESTAMP (UTC) | NOT NULL | R |

Indexes: unique on idempotency_key; non-unique on (mobile_e164, created_at) for duplicate-window checks [window PENDING].

### 10.3 otp_verifications
| Field | Type | Constraints | Tag |
|---|---|---|---|
| id | UUID | PK | R |
| mobile_e164 | VARCHAR(13) | NOT NULL | R |
| otp_hash | VARCHAR | NOT NULL (never store plain OTP) | R |
| provider_message_id | VARCHAR | NULL | R |
| sent_at | TIMESTAMP | NOT NULL | R |
| expires_at | TIMESTAMP | NOT NULL | R |
| attempt_count | SMALLINT | DEFAULT 0 | R |
| verified_at | TIMESTAMP | NULL | R |
| lead_id | UUID | FK leads.id, NULL until used | R |
| ip_hash | VARCHAR | NULL | P |

### 10.4 consent_records
| Field | Type | Constraints | Tag |
|---|---|---|---|
| id | UUID | PK | R |
| lead_id | UUID | FK, NOT NULL | R |
| consent_text | TEXT | NOT NULL (exact wording shown) | R |
| policy_version | VARCHAR(20) | NOT NULL | R |
| consented_at | TIMESTAMP | NOT NULL | R |
| ip_address, user_agent | VARCHAR | NULL | P (privacy review) |

### 10.5 lead_attribution
| Field | Type | Constraints | Tag |
|---|---|---|---|
| lead_id | UUID | PK/FK | R |
| utm_source, utm_medium, utm_campaign, utm_term, utm_content | VARCHAR | NULL | P |
| gclid, fbclid | VARCHAR | NULL | P |
| landing_url, referrer | TEXT | NULL | P |

### 10.6 lead_status_history
| Field | Type | Constraints | Tag |
|---|---|---|---|
| id | UUID | PK | R |
| lead_id | UUID | FK | R |
| from_status, to_status | VARCHAR | NOT NULL | R |
| changed_at | TIMESTAMP | NOT NULL | R |
| note | TEXT | NULL | R |

**Retention, access permissions, encryption of PII fields and archival/deletion rules are [PENDING] client and compliance approval.**

## 11. UI/UX Requirements

The client asks for: clean professional financial-services design, strong visual hierarchy, prominent loan amount and rate, easily visible form, clear labels, large employment buttons, simple OTP experience, clearly visible CTA, readable eligibility and document information, easy WhatsApp/phone access, and responsive design **[CONFIRMED]**. **No brand colours, fonts or logos have been supplied; none are invented here. They are [PENDING] client brand assets.**

### 11.1 Layout by device
| Aspect | Desktop | Tablet | Mobile |
|---|---|---|---|
| Hero | Two columns: promo content left, form right | Two columns (landscape) or stacked (portrait) | Single column: heading, three promo points, then form |
| Form | Always visible in first viewport, adjacent to hero | Visible in first viewport | Directly below hero; sticky "Check Eligibility" CTA that scrolls to the form [RECOMMENDED] |
| Section order | Hero + form → benefits → How It Works → Eligibility criteria → Documents Required → repeated CTA → footer | Same | Same, with accordions for long content [RECOMMENDED] |
| Eligibility table | Full table | Full table | Horizontally safe layout (stacked rows) |
| Navigation | Minimal; no distracting menus. Anchor links to sections and a persistent "Check Now" CTA [RECOMMENDED]. Footer: Privacy Policy, Terms, company details [PENDING] | Same | Minimal header; hamburger not required |

### 11.2 Form experience
- Clear, persistent labels (not placeholder-only); helper text for mobile and income.
- Logical order: name, mobile + OTP, employment type, income, city, consent, CTA.
- Correct mobile keyboards (numeric for mobile, OTP and income) and autofill attributes (`autocomplete`, `one-time-code` for OTP).
- Inline validation on blur, with summary focus on first error at submit.
- OTP: separate Send OTP action, 6-box or single input, visible countdown and resend, clear verified indicator.
- Primary CTA "Check Now" is full-width on mobile, high contrast, always visible at form end.

### 11.3 States
| State | Requirement |
|---|---|
| Loading | Skeleton-free fast page; buttons show spinners during OTP send, OTP verify and submit; inputs disabled where appropriate |
| Success | Verified badge after OTP; redirect to Thank You page after submit |
| Error | Field-level messages adjacent to the field, plain language, not colour-only; top-level banner for server/network errors with a retry action |
| Empty / initial | No default employment selection; consent unticked |
| Offline | Detect offline and show a message without losing data |

### 11.4 Accessibility considerations [RECOMMENDED target: WCAG 2.1 AA]
Semantic HTML, programmatic labels, visible focus, full keyboard operation, ARIA live region for errors and OTP status, sufficient contrast, error identification not dependent on colour, touch targets of at least 44×44 px, respect for reduced-motion preference, descriptive link text, language attribute set. Regional language support is **not** requested and is out of scope unless approved.

## 12. Non-Functional Requirements

Numerical targets are **proposals for stakeholder approval**; the client has supplied none.

| ID | Category | Requirement (proposed) |
|---|---|---|
| NFR-001 | Performance | Largest Contentful Paint ≤ 2.5 s and Interaction to Next Paint ≤ 200 ms on a mid-range phone over 4G; total initial page weight ≤ 1 MB excluding third-party tags; API p95 response ≤ 500 ms excluding provider time |
| NFR-002 | Performance | OTP request-to-SMS delivery target: median under 10 s (provider-dependent) |
| NFR-003 | Scalability | Handle traffic spikes at campaign launch: static assets via CDN; API sized for an agreed peak (e.g., 50 form submissions/minute) with autoscaling; expected volumes **[PENDING]** |
| NFR-004 | Availability | Landing and Thank You pages target 99.9% monthly uptime; planned maintenance outside peak ad hours |
| NFR-005 | Reliability | No accepted lead is lost: lead is persisted before delivery to CRM/email; delivery retries with backoff; failed deliveries are visible in logs and alerts |
| NFR-006 | Security | HTTPS/TLS 1.2+ everywhere with HSTS; encryption at rest; server-side validation; OWASP Top 10 controls; secrets management; least-privilege access |
| NFR-007 | Privacy | Collect only the confirmed fields; no PII in URLs, ad-platform events or logs; consent recorded; retention per approved policy |
| NFR-008 | Maintainability | Version-controlled code, automated tests, documented configuration, content (copy, rates, disclaimers, contact numbers) stored in configuration so changes do not require code logic changes |
| NFR-009 | Accessibility | WCAG 2.1 AA target |
| NFR-010 | Browser compatibility | Latest two versions of Chrome, Safari, Firefox, Edge; Chrome on Android and Safari on iOS (last two major OS versions); exact matrix **[PENDING]** (confirm against client analytics) |
| NFR-011 | Mobile responsiveness | Fully usable from 320 px to desktop widths; mobile-first design since traffic comes from ads |
| NFR-012 | Error handling | Every failure has a user-friendly message and a log entry; no stack traces or internal details exposed |
| NFR-013 | Logging and monitoring | Structured logs with request IDs; no OTPs or full PII in logs; uptime monitoring; alerts on elevated error rates, OTP provider failures, lead-delivery failures and abnormal OTP volume (cost abuse) |
| NFR-014 | Backup and recovery | Daily encrypted backups; recovery targets (RPO/RTO) for approval **[PENDING]** |

## 13. Analytics and Tracking

Platforms are **[PENDING]**. Events below are **[RECOMMENDED]**, with event names illustrative. No PII is sent to analytics or ad platforms.

| ID | Event | Trigger | Counted as conversion? |
|---|---|---|---|
| AN-01 | `page_view` (landing) | Landing page load | No |
| AN-02 | `form_start` | First interaction with any form field | No |
| AN-03 | `form_field_error` | Validation error shown (field name only) | No |
| AN-04 | `otp_send_clicked` / `otp_sent` | User taps Send OTP / API success | No |
| AN-05 | `otp_send_failed` | OTP send error or rate limit | No |
| AN-06 | `otp_verified` | API-002 success | No |
| AN-07 | `otp_verify_failed` | Wrong or expired OTP | No |
| AN-08 | `form_submit_clicked` | Check Now clicked with valid form | No |
| AN-09 | `form_submit_failed` | API-003 error | No |
| AN-10 | `lead_submit_success` (server-confirmed) | API-003 success | No (internal, for reconciliation) |
| AN-11 | `page_view` (thank-you) + **conversion** | Thank You page with valid confirmation token, first time only | **Yes: the sole conversion event** |
| AN-12 | `whatsapp_click`, `call_click` | Contact actions on Thank You page | No (secondary engagement) |

**Campaign attribution:** capture UTM parameters and click IDs on landing, persist for the session, and send them with API-003 so each lead is tied to its campaign **[approval PENDING]**.

**Role of the separate Thank You page:** ad platforms can define the conversion as a visit to the Thank You URL. Because the page is reachable only after a server-accepted lead, visits, abandoned forms, failed OTPs and failed submissions never reach it. To prevent inflation from refreshes, bookmarks or direct links, the page fires the conversion tag only when a valid single-use confirmation token is present and not previously consumed, and sends the lead ID as the transaction ID for deduplication. Server-side reconciliation compares platform-reported conversions with accepted leads in the database. Cookie/consent handling for marketing tags follows the client's policy **[PENDING]**.

## 14. Security and Compliance

The exact compliance requirements **must be reviewed with the client and its compliance advisers before production release [CONFIRMED]**. The following are engineering recommendations and areas requiring approval; this document does not give legal advice.

| ID | Area | Requirement / recommendation | Approval needed |
|---|---|---|---|
| SEC-001 | Data in transit | HTTPS everywhere, HSTS, secure cookies | No |
| SEC-002 | Data at rest | Database and backups encrypted; field-level encryption for mobile number and name if policy requires | Client / security |
| SEC-003 | OTP abuse prevention | Rate limits by mobile, IP and device; CAPTCHA; cooldowns; daily send caps; monitoring of SMS spend and pumping patterns; OTP stored hashed, single use | Limits: client |
| SEC-004 | API security | Server-side validation, parameterized queries, CORS restricted to the site origin, security headers (CSP, X-Content-Type-Options, frame protection), request size limits, idempotency keys, no verbose errors | No |
| SEC-005 | Input sanitization | Validate and encode all inputs and outputs; reject markup in name/city; escape the name on the Thank You page | No |
| SEC-006 | Consent recording | Store exact consent text, policy version, timestamp (FR-010) | Privacy owner |
| SEC-007 | Data retention | Retention period, deletion and archival rules | **Client and compliance (PENDING)** |
| SEC-008 | Access control | Lead data accessible only to authorized personnel; least privilege; audit logging of access; MFA for any console or dashboard | Roles: client |
| SEC-009 | Secure document handling | The page does **not** collect PAN, salary slips or other KYC documents. Any later document upload must use an approved, secured mechanism; no collection through email or unsecured channels | Client / compliance |
| SEC-010 | Privacy Policy and Terms | Must be published and linked; wording and versioning supplied by the client | Client |
| SEC-011 | Indian regulatory considerations | To be reviewed with compliance: the Digital Personal Data Protection Act, 2023 (notice and consent, purpose limitation, data principal rights); RBI guidance on digital lending and advertising/disclosure practices depending on the company's role (lender, sourcing partner or intermediary); TRAI/DLT rules for commercial SMS, calls and WhatsApp; Do-Not-Disturb/NCPR handling for outbound calls; advertising standards on rate and approval claims; data localization expectations | **Compliance (PENDING)** |
| SEC-012 | Third-party scripts | Minimal tags; no data sharing with ad platforms beyond approved events; vendor data-processing terms | Client |
| SEC-013 | Security testing | Pre-launch vulnerability scan and penetration test of the API and forms | Client |

## 15. Error Handling and Edge Cases

Message copy is **[RECOMMENDED]**; limits referenced are **[PENDING]** (Section 7.1).

| ID | Scenario | System behaviour | User message (proposed) |
|---|---|---|---|
| EC-01 | Invalid mobile number | Block OTP request; no API call | "Enter a valid 10-digit Indian mobile number." |
| EC-02 | Incorrect OTP | Increment attempts; allow retry until limit | "The OTP you entered is incorrect." |
| EC-03 | Expired OTP | Reject; enable Resend | "This OTP has expired. Please request a new one." |
| EC-04 | OTP delivery failure | Log provider error; allow retry; offer fallback after repeated failure (e.g., voice OTP only if provider supports it, or phone contact) | "We couldn't send the OTP. Please try again." |
| EC-05 | Too many OTP requests | HTTP 429; show cooldown timer | "Too many attempts. Please try again after [time]." |
| EC-06 | Network interruption | Keep form data; detect offline; allow retry | "Connection lost. Please check your internet and try again." |
| EC-07 | Duplicate form submission | Idempotency key and button lock; return the original result | None (seamless) |
| EC-08 | Backend failure (5xx) | Preserve data; do not redirect; generic retry; alert operations | "Something went wrong. Please try again in a moment." |
| EC-09 | Missing consent | Block submit | "Please accept the consent to continue." |
| EC-10 | Invalid income | Block submit | "Enter a valid amount greater than 0." |
| EC-11 | Unexpected API response (malformed, unknown code) | Treat as failure, log with request ID, show generic error, never show raw payload; never redirect | "Something went wrong. Please try again." |
| EC-12 | Failed redirection after accepted lead | Show an inline success message with the confirmation and contact options; retry navigation; the conversion tag fires only on the Thank You page, so confirm tracking behaviour (mismatch risk noted in RK-09) | "Your request has been received. Please continue to the confirmation page." |
| EC-13 | Repeated Thank You page visits | Token consumed or session flag prevents conversion refire; page still renders a safe confirmation (first name only while token is valid) | None |
| EC-14 | OTP verified, then mobile edited | Verification reset | "Please verify your new mobile number." |
| EC-15 | Verification token expired before submit | Require re-verification; keep other fields | "Your verification has expired. Please verify your number again." |
| EC-16 | Lead stored but CRM/email delivery fails | Lead remains `accepted`; retry with backoff; alert; customer is unaffected | None |
| EC-17 | Browser back button from Thank You page | Form is reset (no re-submission); no conversion refire | None |
| EC-18 | JavaScript disabled or blocked | Show a no-script notice with the phone number | "Please enable JavaScript or call us at [number]." |

## 16. Acceptance Criteria

Detailed Given/When/Then criteria are embedded with each module in Section 6 (AC-001 to AC-046). The table below provides traceability and adds cross-cutting criteria.

### 16.1 Traceability
| Requirement | Acceptance criteria |
|---|---|
| FR-001 Hero | AC-001, AC-002 |
| FR-002 Promotional content | AC-003, AC-004 |
| FR-003 Form | AC-005, AC-006 |
| FR-004 Name | AC-007 to AC-009 |
| FR-005 Mobile | AC-010, AC-011 |
| FR-006 OTP | AC-012 to AC-017 |
| FR-007 Employment type | AC-018 to AC-020 |
| FR-008 Income | AC-021, AC-022 |
| FR-009 City | AC-023, AC-024 |
| FR-010 Consent | AC-025 to AC-027 |
| FR-011 Submission | AC-028 to AC-031 |
| FR-012 How It Works | AC-032, AC-033 |
| FR-013 Eligibility criteria | AC-034, AC-035 |
| FR-014 Documents | AC-036, AC-037 |
| FR-015 Thank You page | AC-038 to AC-040 |
| FR-016 WhatsApp and Call | AC-041 to AC-043 |
| FR-017 Conversion tracking | AC-044 to AC-046 |

### 16.2 Cross-cutting criteria
| ID | Criterion (Given / When / Then) |
|---|---|
| AC-047 | *Given* a mobile device on 4G, *when* the landing page loads, *then* LCP ≤ 2.5 s (proposed target, NFR-001) |
| AC-048 | *Given* viewport widths of 320, 375, 768, 1024 and 1440 px, *then* no horizontal scrolling or overlapping content occurs and the form is fully usable |
| AC-049 | *Given* a keyboard-only user, *then* all form controls and CTAs are reachable and operable with visible focus |
| AC-050 | *Given* a submission, *then* the server re-validates every field and rejects tampered values even if client validation is bypassed |
| AC-051 | *Given* a lead is accepted, *then* the stored record includes the confirmed fields (name, mobile, verification status, employment type, income, city, consent status, timestamp) |
| AC-052 | *Given* 100 consecutive OTP requests from one IP, *then* throttling engages per the approved limits |
| AC-053 | *Given* a lead accepted but delivery to the destination fails, *then* the lead is retained and retried, and the customer still reaches the Thank You page |
| AC-054 | *Given* the Thank You URL is opened directly, *then* no personal data is displayed and no conversion fires |
| AC-055 | *Given* any page, *then* no text implies guaranteed approval, and disclaimers required by the client are visible |
| AC-056 | *Given* the Privacy Policy and Terms links, *then* they open the published documents |

## 17. QA and Testing Requirements

| ID | Test type | Scope and expectations |
|---|---|---|
| QA-001 | Functional testing | End-to-end journey (Section 5), all modules FR-001 to FR-017, content accuracy against client document |
| QA-002 | Form validation testing | Boundary and negative cases per field: empty, whitespace, special characters, markup, very long input, Unicode names, comma/Indian-format income, 0 and negative, edited-after-verification |
| QA-003 | OTP testing | Correct, wrong, expired, resend, cooldown, attempt limit, lockout, delayed SMS, delivery failure, provider downtime; use provider test/sandbox numbers in non-production; never fixed OTPs in production |
| QA-004 | API testing | Contract tests for API-001 to API-004 (and API-005 if approved): schema, status codes, auth, idempotency, rate limits, malformed payloads |
| QA-005 | Integration testing | Provider integration, database persistence, lead delivery adapter (CRM/webhook/email, once chosen), tag manager and conversion tag |
| QA-006 | Responsive testing | Breakpoints from 320 px to large desktop; portrait/landscape; sticky CTA; touch targets |
| QA-007 | Cross-browser testing | Matrix from NFR-010 on real devices or a device cloud; Safari iOS and Android Chrome prioritized |
| QA-008 | Security testing | OWASP checks, XSS and injection attempts, OTP brute force and enumeration, rate-limit bypass, CORS and header review, dependency scanning, penetration test before launch |
| QA-009 | Performance testing | Lighthouse/Core Web Vitals on mid-range mobile profile; load test of API at agreed peak and spike; OTP provider throughput |
| QA-010 | Conversion tracking testing | Verify exactly one conversion per accepted lead; zero on failed OTP/submission, refresh, direct URL access and back navigation; verify transaction ID deduplication in each ad platform's test mode and debugger; reconcile counts with database |
| QA-011 | Accessibility testing | Automated scan plus manual screen reader (VoiceOver, TalkBack) and keyboard testing |
| QA-012 | Regression testing | Automated suite for validation, OTP and submission flows on each release: React component tests (Vitest and React Testing Library) and browser end-to-end tests (Playwright or Cypress); smoke tests after each deployment |
| QA-013 | UAT | Client sign-off on copy, disclaimers, contact numbers, callback wording and tracking |
| QA-014 | Content and compliance review | Final check that every claim matches approved disclosures |

## 18. Dependencies and Risks

### 18.1 Dependencies
| ID | Dependency | Owner | Impact if unresolved |
|---|---|---|---|
| DEP-01 | OTP/SMS provider selection, account, DLT registration (sender ID, templates) | Client / vendor | OTP and therefore lead submission cannot launch |
| DEP-02 | Lead destination: CRM, database access, or email/export mechanism | Client | Leads cannot reach the loan expert team; MVP delivery blocked |
| DEP-03 | Self-employed eligibility and document requirements | Client | Self-employed visitors receive incomplete or misleading information |
| DEP-04 | Callback commitment (e.g., 15 minutes) and working hours | Client (operations) | Thank You page copy cannot be published; risk of an unfulfillable promise |
| DEP-05 | Official WhatsApp number, phone number, prefilled message | Client | Contact actions cannot be built |
| DEP-06 | Privacy Policy, Terms, consent text versioning, retention policy | Client / compliance | Consent links and compliance cannot be finalized; launch risk |
| DEP-07 | Lender relationships and the company's role (facilitator, sourcing partner, direct lender, other) | Client | Disclosures and claims such as rate and disbursal cannot be finalized |
| DEP-08 | Ad accounts (Google Ads, Meta, GA), conversion IDs, tag manager access, cookie/consent policy | Client / agency | Conversion tracking cannot be configured or validated |
| DEP-09 | Brand assets (logo, colours, fonts), disclaimers copy | Client | UI/UX design delayed |
| DEP-10 | Hosting, domain, SSL and DNS access | Client / DevOps | Deployment delayed |
| DEP-11 | Operational readiness of the loan expert team (staffing for callback windows) | Client | Poor customer experience; low callback completion |
| DEP-12 | Decisions on duplicate policy, OTP limits, income thresholds, city input | Client | Business rules cannot be finalized; rework risk |

### 18.2 Risks
| ID | Risk | Likelihood / Impact | Mitigation |
|---|---|---|---|
| RK-01 | Misleading claims (guaranteed approval, 24–48 hour disbursal) cause regulatory or reputational harm | Medium / High | Mandatory disclaimers, compliance review, content in config |
| RK-02 | Callback promise cannot be met | Medium / High | Do not publish until approved; operational check |
| RK-03 | OTP abuse and SMS cost inflation (pumping) | Medium / High | Rate limits, CAPTCHA, spend caps, monitoring |
| RK-04 | OTP friction lowers conversion | Medium / Medium | Fast delivery, autofill, clear UI; monitor drop-off at OTP step |
| RK-05 | Duplicate or fake leads inflate ad cost and conversion counts | Medium / High | Idempotency, OTP verification, deduplicated tracking, server reconciliation |
| RK-06 | Privacy non-compliance (consent, retention, localization) | Medium / High | Early compliance review, minimal data, Indian-region hosting recommendation |
| RK-07 | Late CRM/destination decision delays the build | High / High | Decide in discovery; start with provider-agnostic adapter |
| RK-08 | Missing self-employed content | High / Medium | Label salaried list clearly until supplied |
| RK-09 | Redirect failure or ad-blockers cause platform-reported conversions to differ from real leads | Medium / Medium | Server-side reconciliation; optional server-side conversion API (requires approval) |
| RK-10 | Slow page load reduces ad performance | Medium / Medium | Performance budget, static delivery, minimal tags |
| RK-11 | Scope creep into dashboard, document upload, notifications | Medium / Medium | Change control against Section 3 |

## 19. Assumptions and Open Questions

### 19.1 Assumptions (all unapproved)
| ID | Assumption | If wrong |
|---|---|---|
| AS-01 | All six form fields are mandatory | Form and validation rules change |
| AS-02 | Mobile numbers are Indian only (+91, 10 digits starting 6–9) | Country selector and validation change |
| AS-03 | OTP is delivered by SMS | Voice/WhatsApp OTP integration needed |
| AS-04 | The lead stays server-side until the business team receives it through an agreed channel; no customer login exists | Account and auth scope grows |
| AS-05 | Traffic is primarily mobile | Layout priorities shift |
| AS-06 | English is the only language at launch | Localization effort added |
| AS-07 | Single landing page version at launch (no A/B tests) | Experimentation tooling added |
| AS-08 | The Thank You page can be reached only through a successful submission | Tracking logic changes |
| AS-09 | Campaign attribution data (UTM, click IDs) may be stored with leads | Attribution design changes pending privacy review |
| AS-10 | Cookie banner and consent mode are required for marketing tags | Tag-loading rules change |

### 19.2 Open questions (require client confirmation)
| ID | Question | Affects |
|---|---|---|
| OQ-01 | What is Dynamic Financial Services' role: direct lender, loan facilitator, sourcing partner or other? Which lenders are involved? | Disclosures, legal copy, compliance |
| OQ-02 | What exact disclaimers must accompany 9.99% p.a. and 24–48 hour disbursal? | FR-001, FR-002, FR-012 |
| OQ-03 | Do the eligibility criteria apply to both salaried and self-employed? What are the self-employed criteria? | FR-013 |
| OQ-04 | What documents are required from self-employed applicants? | FR-014 |
| OQ-05 | Where are documents submitted (this site, lender portal, or another platform)? | FR-012 Step 4, SEC-009 |
| OQ-06 | Which OTP provider and delivery method (SMS, voice)? What are expiry, resend and attempt limits? | FR-006, API-001/002 |
| OQ-07 | Where do leads go: CRM (which), database, email, sheet, or other? Is an API available? | TR-007, DEP-02 |
| OQ-08 | Is a lead management dashboard, admin access or export required? Who are the authorized users and roles? | API-005, SEC-008 |
| OQ-09 | What is the confirmed callback commitment (15 minutes?) and working hours? | FR-015 |
| OQ-10 | What are the WhatsApp number, call number, and prefilled WhatsApp message? | FR-016 |
| OQ-11 | Which ad and analytics platforms (Google Ads, Meta, GA, others)? Account access? Server-side conversion tracking wanted? | FR-017, Section 13 |
| OQ-12 | What cookie/consent policy applies to marketing tags? | Section 13, 14 |
| OQ-13 | City field: free text, autocomplete or fixed list? Are there serviceable-city restrictions? | FR-009 |
| OQ-14 | Income field: minimum, maximum, behaviour below ₹25,000? | FR-008 |
| OQ-15 | Duplicate policy: what time window; merge, reject or accept repeated mobile numbers? | FR-011 |
| OQ-16 | Name rules: is a surname required? | FR-004 |
| OQ-17 | Data retention period, deletion process, data hosting location? | SEC-007, TR-013 |
| OQ-18 | Are Privacy Policy and Terms available, and who maintains versions? | FR-010 |
| OQ-19 | Brand assets, tone, legal entity name and address for the footer, any licence or registration numbers to display? | Section 11 |
| OQ-20 | Browser/device support targets, expected traffic volume and peak, and performance targets? | NFR-003, NFR-010 |
| OQ-21 | Which optional items from Section 3.2 are approved for the initial release (CRM integration, pixels, attribution, notifications, callback assignment)? | Scope, estimate |
| OQ-22 | KPI targets, reporting ownership and definition of a "qualified" lead? | Section 2.7 |
| OQ-23 | Will the Thank You page URL path be fixed, and are any extra elements (e.g., FAQs) wanted? | FR-015 |

## 20. Implementation Roadmap

Phase durations are **proposals** for planning only and depend on client response times to Section 19.

| Phase | Key activities | Proposed duration | Depends on | Exit criteria |
|---|---|---|---|---|
| 1. Requirement discovery | Resolve open questions; confirm role (OQ-01), lead destination, OTP provider, tracking platforms; finalize PRD v1.0 | 1–2 weeks | Client availability | Signed-off PRD and decisions log |
| 2. UI/UX design | Wireframes, mobile-first visual design, form and OTP states, accessibility review, Thank You page | 1–2 weeks | Phase 1 content and brand assets (DEP-09) | Approved designs |
| 3. Frontend development | React app setup (Vite, TypeScript, routing, linting, CI); landing and Thank You pages as React components, form with validation, OTP UI, responsive behaviour, tag manager hooks, API client run against mocks | 2 weeks | Phase 2 | Pages integrated against API mocks |
| 4. Backend development | API-001 to API-004, database, rate limiting, idempotency, consent records, logging | 2 weeks (parallel with Phase 3) | Phase 1 decisions | APIs pass contract tests |
| 5. Third-party integrations | OTP provider (with DLT if applicable), lead delivery adapter/CRM, analytics and conversion tags | 1–2 weeks | DEP-01, DEP-02, DEP-08 | End-to-end flow works in staging |
| 6. QA and testing | QA-001 to QA-012: functional, security, performance, tracking | 1–2 weeks | Phases 3–5 | No open critical/high defects |
| 7. UAT | Client verifies copy, disclaimers, contacts, tracking and lead delivery | 1 week | Phase 6; approved copy (DEP-04 to DEP-07) | Written client sign-off |
| 8. Deployment | Production setup, DNS/SSL, monitoring, backups, dry-run with live OTP and test conversion, go-live checklist, compliance sign-off | 2–3 days | Phase 7; DEP-06, DEP-10 | Production live |
| 9. Production monitoring | Hypercare: monitor errors, OTP delivery, lead delivery, conversions vs database; first KPI report; optimization backlog | 2–4 weeks after launch | Phase 8 | Stable metrics; handover |

**Critical-path dependencies:** lead destination and OTP provider decisions (Phase 1) gate Phase 4–5; compliance and disclosure approval gates UAT and go-live; callback commitment and contact numbers gate the Thank You page content.

**Version history:** v0.1, 15 December 2026, initial draft for client review. v0.2, 15 December 2026, frontend specified as React (TR-001, TR-002, Section 8.2, QA-012, Phase 3).
