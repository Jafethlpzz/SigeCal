// Base de datos local en memoria para SigeCal.
// Aquí se guardan los docentes, materias y estudiantes usados por la demo.
const database = {
    docentes: [
        { codigo: "DOC123", nombre: "Prof. Alejandro Silva", materia: "Matemáticas" }
    ],
    materias: [
        { id: "math", nombre: "Matemáticas", horas: "40 hrs" },
        { id: "sci", nombre: "Ciencias", horas: "32 hrs" },
        { id: "hist", nombre: "Historia", horas: "24 hrs" }
    ],
    estudiantes: [
        { 
            codigo: "EST456", 
            nombre: "Edner Lopez", 
            asistencia: 92, 
            notas: { math: 8.5, sci: 9.0, hist: 7.5 } 
        },
        { 
            codigo: "EST789", 
            nombre: "Rene Selva", 
            asistencia: 98, 
            notas: { math: 9.5, sci: 10.0, hist: 9.0 } 
        },
        { 
            codigo: "EST111", 
            nombre: "Carlos Lopez", 
            asistencia: 75, 
            notas: { math: 5.0, sci: 6.0, hist: 5.5 } 
        },
        { 
            codigo: "EST222", 
            nombre: "Daniel Selva", 
            asistencia: 88, 
            notas: { math: 6.5, sci: 7.2, hist: 8.0 } 
        }
    ]
};