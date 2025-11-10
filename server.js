// --- ESTE ES EL BACKEND (ACTUALIZADO PARA KANBAN) ---
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// --- Conexión a MongoDB (Sin cambios) ---
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("¡Conexión a MongoDB Atlas exitosa!");
    })
    .catch((error) => {
        console.error("Error al conectar a MongoDB:", error);
    });

// --- ¡NUEVO MODELO DE DATOS! ---
const TareaSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    descripcion: { type: String },
    responsable: { type: String, required: true },
    prioridad: { type: String, enum: ['Baja', 'Media', 'Alta'], default: 'Media' },
    estado: { type: String, enum: ['Pendiente', 'EnProgreso', 'Terminado'], default: 'Pendiente' }
}, { timestamps: true }); // timestamps añade createdAt y updatedAt

const Tarea = mongoose.model('Tarea', TareaSchema);

// --- Rutas CRUD ---

// (R)EAD - Obtener todas las tareas
app.get('/api/tareas', async (req, res) => {
    try {
        const tareas = await Tarea.find().sort({ createdAt: -1 }); // Muestra las más nuevas primero
        res.json(tareas);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al obtener tareas" });
    }
});

// (C)REATE - Crear una tarea
app.post('/api/tareas', async (req, res) => {
    try {
        // Recibimos los nuevos campos del formulario del modal
        const nuevaTarea = new Tarea({
            titulo: req.body.titulo,
            descripcion: req.body.descripcion,
            responsable: req.body.responsable,
            prioridad: req.body.prioridad,
            estado: 'Pendiente' // Todas las tareas nuevas van a "Pendiente"
        });
        const tareaGuardada = await nuevaTarea.save();
        res.status(201).json(tareaGuardada);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al crear tarea" });
    }
});

// (U)PDATE - Actualizar una tarea (texto, estado, etc.)
app.put('/api/tareas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // req.body puede contener CUALQUIER campo que queramos actualizar
        // (ej. {titulo: "..."} o {estado: "EnProgreso"})
        const tareaActualizada = await Tarea.findByIdAndUpdate(
            id, 
            req.body, 
            { new: true } // {new: true} hace que nos devuelva el documento YA actualizado
        );

        if (!tareaActualizada) {
            return res.status(404).json({ mensaje: "Tarea no encontrada" });
        }
        
        res.json(tareaActualizada);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al actualizar tarea" });
    }
});

// (D)ELETE - Eliminar una tarea
app.delete('/api/tareas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const tareaEliminada = await Tarea.findByIdAndDelete(id);

        if (!tareaEliminada) {
            return res.status(404).json({ mensaje: "Tarea no encontrada" });
        }
        
        res.json({ mensaje: "Tarea eliminada" });
    } catch (error) {
        res.status(500).json({ mensaje: "Error al eliminar tarea" });
    }
});

app.listen(port, () => {
    // --- CORRECCIÓN AQUÍ ---
    // Faltaban las comillas invertidas (`)
    console.log(`Servidor corriendo en http://localhost:${port}`);
});