// Position-level vacancy counts, not whole-organization totals.
// eligibility: "cse" = CSE/CS/ICT or BSc Engineering qualifies irrespective of seats.
// eligibility: "honours" = ANY subject 4-year honours/degree AND >= 30 seats for THIS post.
// News discovery is unverified and never inserted into this verified-source snapshot.
// Original PDF and eligibility (including SSC/HSC, age and service experience) prevail.
export const JOBS_LAST_CHECKED = "2026-12-29";

const bcs52 = {
  organization: "BPSC — ৫২তম বিসিএস (বিশেষ) পরীক্ষা-২০২৬",
  sector: "Government", eligibility: "honours",
  opens: "2027-01-10", opensTime: "10:00:00", deadline: "2027-01-31", deadlineTime: "18:00:00",
  url: "https://bpsc.teletalk.com.bd/",
  circularUrl: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bpsc/2026/11/521c111d-0b0a-43d8-8491-eb0190dc9896.pdf",
  instructionUrl: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bpsc/2026/11/c2124fd7-7c2f-4b65-bed7-44ec6b8bf2f9.pdf",
  verifiedOn: "2026-12-29",
  qualification: "স্বীকৃত বিশ্ববিদ্যালয়ের স্নাতকোত্তর অথবা HSC-এর পর যেকোনো বিষয়ে ৪ বছর মেয়াদি স্নাতক/সমমান; একাধিক তৃতীয় বিভাগ/শ্রেণি বা সমমানের GPA গ্রহণযোগ্য নয়।",
  note: "১ ডিসেম্বর ২০২৬-এ বয়স ২১–৩২ বছর। ১০ জানুয়ারি ২০২৭ সকাল ১০টায় আবেদন শুরু; দুই ক্যাডারের জন্য একই BPSC Form-1। সাধারণ ফি ২০৫ টাকা; বিজ্ঞপ্তিতে নির্ধারিত বিশেষ শ্রেণির জন্য ৫৫ টাকা।",
};

export const officialJobs = [
  {
    ...bcs52, id: "bpsc-bcs52-admin-2026", title: "সহকারী কমিশনার (বিসিএস প্রশাসন)", vacancies: 400,
    tags: ["52nd BCS", "Special BCS", "Honours", "Any subject", "Administration", "110"]
  },
  {
    ...bcs52, id: "bpsc-bcs52-police-2026", title: "সহকারী পুলিশ সুপার (বিসিএস পুলিশ)", vacancies: 300,
    note: bcs52.note + " পুলিশ ক্যাডারের শারীরিক ও অন্যান্য শর্ত মূল বিজ্ঞপ্তিতে দেখুন।",
    tags: ["52nd BCS", "Special BCS", "Honours", "Any subject", "Police", "117"]
  },
  {
    id: "bogmc-am-admin-2026", organization: "Petrobangla", title: "সহকারী ব্যবস্থাপক (প্রশাসন)",
    sector: "Semi-government", eligibility: "honours", vacancies: 97,
    opens: "2026-10-18", deadline: "2026-11-17", deadlineTime: "16:59:59",
    url: "https://bogmc.teletalk.com.bd/bogmc_2026/",
    circularUrl: "https://bogmc.teletalk.com.bd/bogmc_2026/circulars.php",
    verifiedOn: "2026-11-12", qualification: "যেকোনো বিষয়ে ৪ বছর মেয়াদি স্নাতক/সমমান অথবা স্নাতকোত্তর।",
    note: "গ্রেড-৯; শিক্ষাজীবনে তৃতীয় বিভাগ গ্রহণযোগ্য নয়। একই বিজ্ঞপ্তিতে একাধিক পদে আবেদনের বিধি মূল PDF-তে দেখুন।",
    tags: ["Honours", "Any subject", "Administration", "Grade 9"]
  },
  {
    id: "bogmc-ao-admin-2026", organization: "Petrobangla", title: "সহকারী কর্মকর্তা (প্রশাসন)",
    sector: "Semi-government", eligibility: "honours", vacancies: 73,
    opens: "2026-10-18", deadline: "2026-11-17", deadlineTime: "16:59:59",
    url: "https://bogmc.teletalk.com.bd/bogmc_2026/",
    circularUrl: "https://bogmc.teletalk.com.bd/bogmc_2026/circulars.php",
    verifiedOn: "2026-11-12", qualification: "যেকোনো বিষয়ে ৪ বছর মেয়াদি স্নাতক/সমমান বা স্নাতকোত্তর।",
    note: "গ্রেড-১০; বিকল্প যোগ্যতা হিসেবে অভিজ্ঞতাসহ সাধারণ স্নাতকও রয়েছে।",
    tags: ["Honours", "Any subject", "Administration", "Grade 10"]
  },
  {
    id: "bogmc-am-cse-2026", organization: "Petrobangla", title: "সহকারী ব্যবস্থাপক (প্রকৌশল—CSE/IT)",
    sector: "Semi-government", eligibility: "cse", vacancies: 25,
    opens: "2026-10-18", deadline: "2026-11-17", deadlineTime: "16:59:59",
    url: "https://bogmc.teletalk.com.bd/bogmc_2026/",
    circularUrl: "https://bogmc.teletalk.com.bd/bogmc_2026/circulars.php",
    verifiedOn: "2026-11-12", qualification: "সংশ্লিষ্ট CSE/IT বিষয়ে BSc Engineering বা বিজ্ঞপ্তিতে নির্ধারিত সমমান।",
    note: "গ্রেড-৯; ২৫টি শুধুমাত্র CSE/IT অংশের পদ, পুরো প্রকৌশল বিভাগের ২৫৬টি নয়।",
    tags: ["CSE", "IT", "Engineering", "Grade 9"]
  },
  {
    id: "bogmc-am-technical-2026", organization: "Petrobangla", title: "সহকারী ব্যবস্থাপক (কারিগরি)",
    sector: "Semi-government", eligibility: "cse", vacancies: 11,
    opens: "2026-10-18", deadline: "2026-11-17", deadlineTime: "16:59:59",
    url: "https://bogmc.teletalk.com.bd/bogmc_2026/",
    circularUrl: "https://bogmc.teletalk.com.bd/bogmc_2026/circulars.php",
    verifiedOn: "2026-11-12", qualification: "যেকোনো বিষয়ে BSc in Engineering; ফলে BSc in CSE-ও যোগ্য বিষয়ের অন্তর্ভুক্ত।",
    note: "গ্রেড-৯; ডিপ্লোমাধারীদের জন্য অভিজ্ঞতার বিকল্প শর্ত আছে; BSc Engineering শর্ত পৃথক।",
    tags: ["CSE", "Any BSc Engineering", "Technical", "Grade 9"]
  },
  {
    id: "bpsc-sub-registrar-2026", organization: "BPSC (নন-ক্যাডার)", title: "সাব-রেজিস্ট্রার (ক্রমিক ৮৭)",
    sector: "Government", eligibility: "honours", vacancies: 48,
    vacanciesDisplay: "৪৮ (অন্য কপিতে ৮৪)", sourceStatus: "count-disputed",
    opens: "2026-10-19", deadline: "2026-11-30",
    url: "https://bpsc.teletalk.com.bd/",
    circularUrl: "https://bpsc.teletalk.com.bd/ncad/doc/ad_202608.pdf",
    verifiedOn: "2026-11-12", qualification: "যেকোনো বিষয়ে দ্বিতীয় শ্রেণি/সমমানের CGPAসহ ৪ বছর মেয়াদি অনার্স; অথবা যোগ্য স্নাতক ও স্নাতকোত্তর।",
    note: "গ্রেড-৯; ৩০+ শর্তে পদটি যোগ্য, কিন্তু অফিসিয়াল PDF-এর সার্চ কপিতে ৪৮ এবং অন্য প্রকাশিত কপিতে ৮৪ পাওয়া গেছে। আবেদন করার আগে মূল PDF-তে সর্বশেষ পদসংখ্যা নিশ্চিত করুন।",
    tags: ["Honours", "Any subject", "Sub Registrar", "Grade 9", "Count needs reconfirmation"]
  },
  {
    id: "bdpost-inspector-2026", organization: "ডাক অধিদপ্তর", title: "ইন্সপেক্টর অব পোস্ট অফিসেস / RMS / PLI / PTC (সমন্বিত)",
    sector: "Government", eligibility: "honours", vacancies: 31,
    opens: "2026-11-10", deadline: "2026-12-10", deadlineTime: "17:00:00",
    url: "https://dgbpo.teletalk.com.bd/",
    circularUrl: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bdpost/2026/10/916edce0-37f5-4852-ae23-1c070033b067.pdf",
    verifiedOn: "2026-11-12", qualification: "স্বীকৃত বিশ্ববিদ্যালয় থেকে স্নাতক বা সমমানের ডিগ্রি (যেকোনো বিষয়)।",
    note: "গ্রেড-১২; ৩১টি পদ এই একত্রিত ইন্সপেক্টর ক্যাটাগরিতে, ১৬৯টি মোট বিজ্ঞপ্তির পদ নয়। সরকারি PDF-এর প্রথম পৃষ্ঠা থেকে যাচাইকৃত।",
    tags: ["Honours", "Any subject", "Inspector", "Grade 12"]
  },
  {
    id: "bpsc-system-analyst-2026", organization: "BPSC (নন-ক্যাডার)", title: "সিস্টেম এনালিস্ট (ক্রমিক ৭৮)",
    sector: "Government", eligibility: "cse", vacancies: 3,
    opens: "2026-10-19", deadline: "2026-11-30",
    url: "https://bpsc.teletalk.com.bd/",
    circularUrl: "https://bpsc.teletalk.com.bd/ncad/doc/ad_202607.pdf",
    verifiedOn: "2026-11-12", qualification: "CSE/CS/EEE/ICT-তে স্নাতক (সম্মান)/সমমান; নির্ধারিত সরকারি/স্বায়ত্তশাসিত পদে ৩ বছরের চাকরির অভিজ্ঞতা।",
    note: "গ্রেড-৫; শুধু প্রাইভেট সফটওয়্যার অভিজ্ঞতা যথেষ্ট নাও হতে পারে। মূল বিজ্ঞপ্তির সার্ভিস-এক্সপেরিয়েন্স শর্ত দেখুন।",
    tags: ["CSE", "ICT", "System Analyst", "Experience required", "Grade 5"]
  },
  {
    id: "bpsc-maintenance-engineer-2026", organization: "BPSC (নন-ক্যাডার)", title: "রক্ষণাবেক্ষণ প্রকৌশলী (ক্রমিক ৭৯)",
    sector: "Government", eligibility: "cse", vacancies: 1,
    opens: "2026-10-19", deadline: "2026-11-30",
    url: "https://bpsc.teletalk.com.bd/",
    circularUrl: "https://bpsc.teletalk.com.bd/ncad/doc/ad_202607.pdf",
    verifiedOn: "2026-11-12", qualification: "CS/CSE/EEE/ICT স্নাতক এবং নির্ধারিত সহকারী রক্ষণাবেক্ষণ প্রকৌশলী/সহকারী প্রোগ্রামার/সিনিয়র কম্পিউটার অপারেটর পদে ৪ বছরের অভিজ্ঞতা।",
    note: "গ্রেড-৬; সংশ্লিষ্ট অভিজ্ঞতা সরকারি/প্রাসঙ্গিক প্রতিষ্ঠানে নির্ধারিত পদে হতে হবে।",
    tags: ["CSE", "ICT", "Maintenance Engineer", "Experience required", "Grade 6"]
  },
  {
    id: "bpsc-programmer-2026", organization: "BPSC (নন-ক্যাডার)", title: "প্রোগ্রামার (ক্রমিক ৮১)",
    sector: "Government", eligibility: "cse", vacancies: 1,
    opens: "2026-10-19", deadline: "2026-11-30",
    url: "https://bpsc.teletalk.com.bd/",
    circularUrl: "https://bpsc.teletalk.com.bd/ncad/doc/ad_202607.pdf",
    verifiedOn: "2026-11-12", qualification: "CS/CSE/EEE/ICT-তে ৪ বছর মেয়াদি স্নাতক এবং নির্ধারিত সিনিয়র কম্পিউটার অপারেটর/সহকারী প্রোগ্রামার/সহকারী রক্ষণাবেক্ষণ প্রকৌশলী পদে ৪ বছর চাকরির অভিজ্ঞতা।",
    note: "গ্রেড-৬; পদবিভিত্তিক অভিজ্ঞতা বাধ্যতামূলক—শুধু BSc CSE যথেষ্ট নয়।",
    tags: ["CSE", "ICT", "Programmer", "Experience required", "Grade 6"]
  },
  {
    id: "bcic-ap-2026", organization: "BCIC", title: "সহকারী প্রোগ্রামার",
    sector: "Semi-government", eligibility: "cse", vacancies: 3,
    opens: "2026-10-14", deadline: "2026-11-12", deadlineTime: "16:59:59",
    url: "https://bcic.teletalk.com.bd/bcic202606/",
    circularUrl: "https://bcic.teletalk.com.bd/bcic202606/circulars.php",
    verifiedOn: "2026-11-12", qualification: "বিজ্ঞপ্তিতে নির্ধারিত CSE/সংশ্লিষ্ট বিষয়ে স্নাতক ও SSC/HSC/CGPA শর্ত।",
    note: "১২ নভেম্বর ২০২৬ বিকাল ৪:৫৯:৫৯-এ আবেদন শেষ; এখন মেয়াদোত্তীর্ণ হলে শুধু Expired ফিল্টারে দেখুন।",
    tags: ["CSE", "IT", "Programmer", "Grade 9"]
  },
  {
    id: "bpatc-ap-2026", organization: "BPATC", title: "Assistant Programmer",
    sector: "Government", eligibility: "cse", vacancies: 2,
    opens: "2026-10-17", deadline: "2026-11-07",
    url: "https://bpatc.teletalk.com.bd/",
    circularUrl: "https://bpatc.teletalk.com.bd/",
    verifiedOn: "2026-10-30", qualification: "কম্পিউটার/সংশ্লিষ্ট বিষয়ে বিজ্ঞপ্তি-নির্ধারিত স্নাতক।",
    note: "আবেদনের সময় শেষ; পুরোনো তথ্য হিসেবে রাখা হয়েছে।",
    tags: ["CSE", "IT", "Grade 9"]
  }
];

export const sourceLinks = [
  { name: "Alljobs by Teletalk", detail: "সরকারি নিয়োগ ও আবেদন", url: "https://alljobs.teletalk.com.bd/" },
  { name: "Bangladesh Public Service Commission", detail: "BCS এবং নন-ক্যাডার", url: "https://bpsc.gov.bd/" },
  { name: "Petrobangla", detail: "জ্বালানি খাতের নিয়োগ", url: "https://petrobangla.org.bd/" },
  { name: "Bangladesh Post Office", detail: "ডাক অধিদপ্তরের নিয়োগ", url: "https://bdpost.gov.bd/" },
  { name: "BCIC", detail: "শিল্প ও প্রযুক্তি পদ", url: "https://bcic.gov.bd/" },
  { name: "Bangladesh Bank", detail: "ব্যাংকিং আইটি নিয়োগ", url: "https://erecruitment.bb.org.bd/" },
  { name: "BPATC", detail: "প্রোগ্রামার ও প্রশিক্ষণ কেন্দ্র", url: "https://bpatc.gov.bd/" }
];
