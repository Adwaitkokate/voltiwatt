export const CAMPUS_CONFIG = {
  buildingName: "College of Engineering - Main Academic Block",
  floors: [
    {
      id: "floor-4",
      floorNumber: 4,
      name: "Fourth Floor / Terrace",
      shortCode: "4F",
      hasBlueprint: false,
      elevationY: 34.0,
      description: "Terrace & Utility Enclosures (Blueprint Inactive)"
    },
    {
      id: "floor-3",
      floorNumber: 3,
      name: "Third Floor",
      shortCode: "3F",
      hasBlueprint: true,
      elevationY: 25.5,
      description: "Civil Engineering Wing-B & Mechanical Engineering Wing-A",
      wings: {
        wingB: {
          dept: "CIVIL ENGG. DEPT.",
          wing: "WING-B",
          rooms: [
            { id: "3B-9303", name: "BASIC CIVIL ENGG. LAB", code: "9303LA", type: "Laboratory", col: 0, span: 1 },
            { id: "3B-9304", name: "ENGG. MECHANICS LAB", code: "9304LA", type: "Laboratory", col: 1, span: 1 },
            { id: "3B-C303", name: "CLASS ROOM", code: "C-303", type: "Classroom", col: 2, span: 1 },
            { id: "3B-9306", name: "CLASS ROOM", code: "9306CR", type: "Classroom", col: 3, span: 1 },
            { id: "3B-9307", name: "SURVEYING LAB", code: "9307LA", type: "Laboratory", col: 4, span: 1 },
            { id: "3B-9308", name: "CLASS ROOM", code: "9308CR", type: "Classroom", col: 5, span: 1 },
            { id: "3B-9309", name: "TUTORIAL ROOM", code: "9309TU", type: "Tutorial", col: 6, span: 1 },
            { id: "3B-TOILET", name: "WASHROOMS", code: "TOILET", type: "Utility", col: 7, span: 0.6 }
          ]
        },
        wingA: {
          dept: "MECH. ENGG. DEPT.",
          wing: "WING-A",
          rooms: [
            { id: "3A-M301", name: "CLASS ROOM", code: "M-301", type: "Classroom", col: 0, span: 1 },
            { id: "3A-M302", name: "CLASS ROOM", code: "M-302", type: "Classroom", col: 1, span: 1 },
            { id: "3A-STAIR1", name: "STAIRCASE", code: "STAIR-1", type: "Stairs", col: 2, span: 0.5 },
            { id: "3A-M303", name: "CLASS ROOM", code: "M-303", type: "Classroom", col: 2.5, span: 1 },
            { id: "3A-M304", name: "IFP LAB", code: "M-304", type: "Laboratory", col: 3.5, span: 1 },
            { id: "3A-M305", name: "STAFF ROOM", code: "M-305", type: "Staff Room", col: 4.5, span: 1 },
            { id: "3A-STAIR2", name: "STAIRCASE", code: "STAIR-2", type: "Stairs", col: 5.5, span: 0.5 },
            { id: "3A-M306", name: "BME LAB", code: "M-306", type: "Laboratory", col: 6, span: 1 },
            { id: "3A-C307A", name: "DEPT. LIBRARY", code: "C-307A", type: "Library", col: 7, span: 0.5 },
            { id: "3A-C307B", name: "GIRL'S COMM. ROOM", code: "C-307B", type: "Common Room", col: 7.5, span: 0.5 }
          ]
        }
      }
    },
    {
      id: "floor-2",
      floorNumber: 2,
      name: "Second Floor",
      shortCode: "2F",
      hasBlueprint: true,
      elevationY: 17.0,
      description: "Active IoT Prototype Deployment - Classroom 9206CR",
      activeFloor: true,
      activeRoomId: "CR-9206",
      activeRoomCode: "9206CR",
      wings: {
        wingB: {
          dept: "CIVIL ENGG. DEPT.",
          wing: "WING-B",
          rooms: [
            { id: "GEOTECH-LAB", name: "GEOTECH. ENGG. LAB", code: "GL-201", type: "Laboratory", col: 0, span: 1 },
            { id: "TRANS-LAB", name: "TRANSPORTATION ENGG. LAB", code: "9204LA", type: "Laboratory", col: 1, span: 1 },
            { id: "CR-9205", name: "CLASS ROOM", code: "9205CR", type: "Classroom", col: 2, span: 1 },
            {
              id: "CR-9206",
              name: "CLASS ROOM",
              code: "9206CR",
              type: "Lecture Hall",
              col: 3,
              span: 1,
              isPrototype: true,
              controller: {
                deviceId: "ESP32-9206CR",
                type: "ESP32 DevKit V1",
                status: "OFFLINE",
                ip: null
              },
              loads: [
                {
                  id: "fan1",
                  name: "Fan 1",
                  type: "Ceiling Fan",
                  category: "fan",
                  channel: 1,
                  gpio: 25,
                  activeLow: true,
                  state: false
                },
                {
                  id: "light1",
                  name: "Light 1",
                  type: "Tube Light",
                  category: "light",
                  channel: 2,
                  gpio: 26,
                  activeLow: true,
                  state: false
                }
              ]
            },
            { id: "FACULTY-9207", name: "FACULTY CABIN", code: "9207TU", type: "Cabin", col: 4, span: 0.8 },
            { id: "ENV-LAB", name: "ENV. ENGG. LAB", code: "9208LA", type: "Laboratory", col: 4.8, span: 1.2 },
            { id: "FACULTY-9209", name: "FACULTY / BOY'S COMMON ROOM", code: "9209CM", type: "Cabin", col: 6, span: 1 },
            { id: "2B-TOILET", name: "WASHROOMS", code: "TOILET", type: "Utility", col: 7, span: 0.6 }
          ]
        },
        wingA: {
          dept: "MECH. ENGG. DEPT.",
          wing: "WING-A",
          rooms: [
            { id: "M-201", name: "CLASS ROOM", code: "M-201", type: "Classroom", col: 0, span: 1 },
            { id: "M-202", name: "CLASS ROOM", code: "M-202", type: "Classroom", col: 1, span: 1 },
            { id: "2A-STAIR1", name: "STAIRCASE", code: "STAIR-1", type: "Stairs", col: 2, span: 0.5 },
            { id: "M-203", name: "DOM LAB", code: "M-203", type: "Laboratory", col: 2.5, span: 1 },
            { id: "M-204", name: "TOM LAB", code: "M-204", type: "Laboratory", col: 3.5, span: 1 },
            { id: "M-205", name: "STAFF ROOM", code: "M-205", type: "Staff Room", col: 4.5, span: 1 },
            { id: "2A-STAIR2", name: "STAIRCASE", code: "STAIR-2", type: "Stairs", col: 5.5, span: 0.5 },
            { id: "M-206", name: "PG DESIGN LAB", code: "M-206", type: "Laboratory", col: 6, span: 1 },
            { id: "M-207", name: "CLASS ROOM", code: "M-207", type: "Classroom", col: 7, span: 1 }
          ]
        }
      }
    },
    {
      id: "floor-1",
      floorNumber: 1,
      name: "First Floor",
      shortCode: "1F",
      hasBlueprint: false,
      elevationY: 8.5,
      description: "Academic Labs & Administrative Offices (Blueprint Inactive)"
    },
    {
      id: "floor-0",
      floorNumber: 0,
      name: "Ground Floor",
      shortCode: "GF",
      hasBlueprint: false,
      elevationY: 0.0,
      description: "Department Portals, Workshop & Seminar Halls (Blueprint Inactive)"
    }
  ]
};

export const FLOOR_PLAN_CONFIG = {
  building: CAMPUS_CONFIG.buildingName,
  floorTitle: "SECOND FLOOR PLAN",
  wingTop: {
    dept: "CIVIL ENGG. DEPT.",
    wing: "WING-B"
  },
  wingBottom: {
    dept: "MECH. ENGG. DEPT.",
    wing: "WING-A"
  },
  activeRoomId: "CR-9206",
  activeRoomCode: "9206CR",
  rooms: [
    ...CAMPUS_CONFIG.floors[2].wings.wingB.rooms,
    ...CAMPUS_CONFIG.floors[2].wings.wingA.rooms
  ]
};
