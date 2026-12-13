/**
 * Clean & Minimal Timetable Configuration
 * Mapped to Primary Classroom: 9206CR
 */

export const TIMETABLE_CONFIG = {
  classroom: "9206CR",
  roomName: "Classroom 9206CR",
  
  schedule: {
    "MON": [
      { id: "MON-1", start: "08:00", end: "09:00", time: "08:00 – 09:00", subject: "Free / Self Study", isBreak: false, defaultOn: false },
      { id: "MON-2", start: "09:00", end: "10:00", time: "09:00 – 10:00", subject: "Free / Preparation", isBreak: false, defaultOn: false },
      { id: "MON-3", start: "10:00", end: "11:00", time: "10:00 – 11:00", subject: "Machine Design (MD)", isBreak: false, defaultOn: true },
      { id: "MON-B1", start: "11:00", end: "11:10", time: "11:00 – 11:10", subject: "☕ 10m Break", isBreak: true, defaultOn: false },
      { id: "MON-4", start: "11:10", end: "12:10", time: "11:10 – 12:10", subject: "MDM-3", isBreak: false, defaultOn: true },
      { id: "MON-5", start: "12:10", end: "13:10", time: "12:10 – 01:10", subject: "Elective (PE-1)", isBreak: false, defaultOn: true },
      { id: "MON-LUNCH", start: "13:10", end: "14:10", time: "01:10 – 02:10", subject: "🍽️ Lunch Break", isBreak: true, defaultOn: false },
      { id: "MON-6", start: "14:10", end: "15:10", time: "02:10 – 03:10", subject: "Practical Lab (Batches)", isBreak: false, defaultOn: true },
      { id: "MON-7", start: "15:10", end: "16:10", time: "03:10 – 04:10", subject: "Practical Lab (Contd.)", isBreak: false, defaultOn: true },
      { id: "MON-8", start: "16:10", end: "17:10", time: "04:10 – 05:10", subject: "PE-1 / Honor Practical", isBreak: false, defaultOn: true },
      { id: "MON-9", start: "17:10", end: "18:10", time: "05:10 – 06:10", subject: "Honor Practical (Contd.)", isBreak: false, defaultOn: true }
    ],

    "TUE": [
      { id: "TUE-1", start: "08:00", end: "09:00", time: "08:00 – 09:00", subject: "Honors / Elective", isBreak: false, defaultOn: true },
      { id: "TUE-2", start: "09:00", end: "10:00", time: "09:00 – 10:00", subject: "Heat Transfer (HT)", isBreak: false, defaultOn: true },
      { id: "TUE-3", start: "10:00", end: "11:00", time: "10:00 – 11:00", subject: "Tutorial (HT / MD)", isBreak: false, defaultOn: true },
      { id: "TUE-B1", start: "11:00", end: "11:10", time: "11:00 – 11:10", subject: "☕ 10m Break", isBreak: true, defaultOn: false },
      { id: "TUE-4", start: "11:10", end: "12:10", time: "11:10 – 12:10", subject: "Elective (PE-1)", isBreak: false, defaultOn: true },
      { id: "TUE-5", start: "12:10", end: "13:10", time: "12:10 – 01:10", subject: "MDM-3", isBreak: false, defaultOn: true },
      { id: "TUE-LUNCH", start: "13:10", end: "14:10", time: "01:10 – 02:10", subject: "🍽️ Lunch Break", isBreak: true, defaultOn: false },
      { id: "TUE-6", start: "14:10", end: "15:10", time: "02:10 – 03:10", subject: "PE-1 Practical", isBreak: false, defaultOn: true },
      { id: "TUE-7", start: "15:10", end: "16:10", time: "03:10 – 04:10", subject: "PE-1 Practical (Contd.)", isBreak: false, defaultOn: true },
      { id: "TUE-8", start: "16:10", end: "17:10", time: "04:10 – 05:10", subject: "MDM-3 Practical", isBreak: false, defaultOn: true },
      { id: "TUE-9", start: "17:10", end: "18:10", time: "05:10 – 06:10", subject: "MDM-3 Practical (Contd.)", isBreak: false, defaultOn: true }
    ],

    "WED": [
      { id: "WED-1", start: "08:00", end: "09:00", time: "08:00 – 09:00", subject: "Honors / Elective", isBreak: false, defaultOn: true },
      { id: "WED-2", start: "09:00", end: "10:00", time: "09:00 – 10:00", subject: "Machine Design (MD)", isBreak: false, defaultOn: true },
      { id: "WED-3", start: "10:00", end: "11:00", time: "10:00 – 11:00", subject: "Tutorial (HT / MD)", isBreak: false, defaultOn: true },
      { id: "WED-B1", start: "11:00", end: "11:10", time: "11:00 – 11:10", subject: "☕ 10m Break", isBreak: true, defaultOn: false },
      { id: "WED-4", start: "11:10", end: "12:10", time: "11:10 – 12:10", subject: "Elective (PE-1)", isBreak: false, defaultOn: true },
      { id: "WED-5", start: "12:10", end: "13:10", time: "12:10 – 01:10", subject: "MDM-3", isBreak: false, defaultOn: true },
      { id: "WED-LUNCH", start: "13:10", end: "14:10", time: "01:10 – 02:10", subject: "🍽️ Lunch Break", isBreak: true, defaultOn: false },
      { id: "WED-6", start: "14:10", end: "15:10", time: "02:10 – 03:10", subject: "Heat Transfer (HT)", isBreak: false, defaultOn: true },
      { id: "WED-7", start: "15:10", end: "16:10", time: "03:10 – 04:10", subject: "Mechatronics (MTR)", isBreak: false, defaultOn: true },
      { id: "WED-8", start: "16:10", end: "17:10", time: "04:10 – 05:10", subject: "Practical Lab (Batches)", isBreak: false, defaultOn: true },
      { id: "WED-9", start: "17:10", end: "18:10", time: "05:10 – 06:10", subject: "Practical Lab (Contd.)", isBreak: false, defaultOn: true }
    ],

    "THU": [
      { id: "THU-1", start: "08:00", end: "09:00", time: "08:00 – 09:00", subject: "Honors / Elective", isBreak: false, defaultOn: true },
      { id: "THU-2", start: "09:00", end: "10:00", time: "09:00 – 10:00", subject: "Empowerment Hour", isBreak: false, defaultOn: true },
      { id: "THU-3", start: "10:00", end: "11:00", time: "10:00 – 11:00", subject: "Mechatronics (MTR)", isBreak: false, defaultOn: true },
      { id: "THU-B1", start: "11:00", end: "11:10", time: "11:00 – 11:10", subject: "☕ 10m Break", isBreak: true, defaultOn: false },
      { id: "THU-4", start: "11:10", end: "12:10", time: "11:10 – 12:10", subject: "MDM-3 Practical", isBreak: false, defaultOn: true },
      { id: "THU-5", start: "12:10", end: "13:10", time: "12:10 – 01:10", subject: "MDM-3 Practical (Contd.)", isBreak: false, defaultOn: true },
      { id: "THU-LUNCH", start: "13:10", end: "14:10", time: "01:10 – 02:10", subject: "🍽️ Lunch Break", isBreak: true, defaultOn: false },
      { id: "THU-6", start: "14:10", end: "15:10", time: "02:10 – 03:10", subject: "Practical Lab (Batches)", isBreak: false, defaultOn: true },
      { id: "THU-7", start: "15:10", end: "16:10", time: "03:10 – 04:10", subject: "Practical Lab (Contd.)", isBreak: false, defaultOn: true },
      { id: "THU-8", start: "16:10", end: "17:10", time: "04:10 – 05:10", subject: "Tutorial (HT / MD)", isBreak: false, defaultOn: true },
      { id: "THU-9", start: "17:10", end: "18:10", time: "05:10 – 06:10", subject: "Self Study / Library", isBreak: false, defaultOn: false }
    ],

    "FRI": [
      { id: "FRI-1", start: "08:00", end: "09:00", time: "08:00 – 09:00", subject: "Free / Study", isBreak: false, defaultOn: false },
      { id: "FRI-2", start: "09:00", end: "10:00", time: "09:00 – 10:00", subject: "Practical Lab (Batches)", isBreak: false, defaultOn: true },
      { id: "FRI-3", start: "10:00", end: "11:00", time: "10:00 – 11:00", subject: "Heat Transfer (HT)", isBreak: false, defaultOn: true },
      { id: "FRI-B1", start: "11:00", end: "11:10", time: "11:00 – 11:10", subject: "☕ 10m Break", isBreak: true, defaultOn: false },
      { id: "FRI-4", start: "11:10", end: "12:10", time: "11:10 – 12:10", subject: "Mechatronics (MTR)", isBreak: false, defaultOn: true },
      { id: "FRI-5", start: "12:10", end: "13:10", time: "12:10 – 01:10", subject: "Mechatronics (Contd.)", isBreak: false, defaultOn: true },
      { id: "FRI-LUNCH", start: "13:10", end: "14:10", time: "01:10 – 02:10", subject: "🍽️ Lunch Break", isBreak: true, defaultOn: false },
      { id: "FRI-6", start: "14:10", end: "15:10", time: "02:10 – 03:10", subject: "Machine Design (MD)", isBreak: false, defaultOn: true },
      { id: "FRI-7", start: "15:10", end: "16:10", time: "03:10 – 04:10", subject: "Tutorial (HT / MD)", isBreak: false, defaultOn: true },
      { id: "FRI-8", start: "16:10", end: "17:10", time: "04:10 – 05:10", subject: "PE-1 / Honor Practical", isBreak: false, defaultOn: true },
      { id: "FRI-9", start: "17:10", end: "18:10", time: "05:10 – 06:10", subject: "Honor Practical (Contd.)", isBreak: false, defaultOn: true }
    ],

    "SAT": [
      { id: "SAT-1", start: "08:00", end: "09:00", time: "08:00 – 09:00", subject: "Free", isBreak: false, defaultOn: false },
      { id: "SAT-2", start: "09:00", end: "10:00", time: "09:00 – 10:00", subject: "Free", isBreak: false, defaultOn: false },
      { id: "SAT-3", start: "10:00", end: "11:00", time: "10:00 – 11:00", subject: "Free", isBreak: false, defaultOn: false },
      { id: "SAT-B1", start: "11:00", end: "11:10", time: "11:00 – 11:10", subject: "☕ 10m Break", isBreak: true, defaultOn: false },
      { id: "SAT-4", start: "11:10", end: "12:10", time: "11:10 – 12:10", subject: "Elective PE-1", isBreak: false, defaultOn: true },
      { id: "SAT-5", start: "12:10", end: "13:10", time: "12:10 – 01:10", subject: "Elective PE-1 (Contd.)", isBreak: false, defaultOn: true },
      { id: "SAT-LUNCH", start: "13:10", end: "14:10", time: "01:10 – 02:10", subject: "🍽️ Lunch Break", isBreak: true, defaultOn: false },
      { id: "SAT-6", start: "14:10", end: "15:10", time: "02:10 – 03:10", subject: "Weekend Activity", isBreak: false, defaultOn: false },
      { id: "SAT-7", start: "15:10", end: "16:10", time: "03:10 – 04:10", subject: "Weekend Activity", isBreak: false, defaultOn: false },
      { id: "SAT-8", start: "16:10", end: "17:10", time: "04:10 – 05:10", subject: "Campus Closed", isBreak: false, defaultOn: false },
      { id: "SAT-9", start: "17:10", end: "18:10", time: "05:10 – 06:10", subject: "Campus Closed", isBreak: false, defaultOn: false }
    ]
  }
};
