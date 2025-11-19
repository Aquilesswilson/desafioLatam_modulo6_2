const { log } = require("console");
const express = require("express");
const path = require("path");
const fs = require("fs");


const app = express();
const PORT = 3000;


app.use(express.json());

// Carpeta Frontend desafio - /public
app.use(express.static(path.join(__dirname, "public")));

//Ruta de prueba, para ver frontend material apoyo
// Requerimiento 2. Devolver página web con get
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
})

const pathRepertorio = path.join(__dirname, "repertorio.json");

function leerRepertorio() {

    try {
        //Verifica si existe archivo, si no, devuelve array vacio
        if (!fs.existsSync(pathRepertorio)) return [];
        const data = fs.readFileSync(pathRepertorio, "utf-8");
        //Si no hay datos, devuelve array vacio            
        if (!data.trim()) return [];
        return JSON.parse(data);

    } catch (error) {
        console.error("Error leyendo repertorio", error);
        return [];
    }


}


function escribirRepositorio(canciones) {
    fs.writeFileSync(pathRepertorio, JSON.stringify(canciones, null, 2), "utf-8")
}

app.post("/canciones", (req, res) => {
    try {
        const { id, titulo, artista, tono } = req.body; //payload
        if (!titulo || !artista || !tono) {
            return res
                .status(400)
                .json({ error: "Completar todos los campos" });
        }

        const canciones = leerRepertorio();

        const nuevaCancion = {
            id,
            titulo,
            artista,
            tono,
        };

        //Se agrega al array
        canciones.push(nuevaCancion);

        //Escribe JSON
        escribirRepositorio(canciones);
        res.status(201).json(nuevaCancion);
    } catch (error) {
        console.error("Error en POST /canciones", error);
        res.status(500).json({ error: "Error interno" });
    }
})

app.get("/canciones", (req, res) => {
    const canciones = leerRepertorio();
    res.json(canciones);
})

app.put("/canciones/:id", (req, res) => {

    //Manipular parametros
    const { id } = req.params;
    const { titulo, artista, tono } = req.body;

    if (!titulo || !artista || !tono) {
        return res
            .status(400)
            .json({ error: "No se ha recibido los parametros a editar" })
    }

    const canciones = leerRepertorio();
    const index = canciones.findIndex((c) => c.id === id);

    canciones[index] = {
        ...canciones[index],
        titulo,
        artista,
        tono
    }

    escribirRepositorio(canciones);
    res.json(canciones[index]);
})

app.delete("/canciones/:id", (req, res) => {
    const { id } = req.params;
    const canciones = leerRepertorio();
    const index = canciones.findIndex((c) => c.id === id);

    //Elimina con function splice()
    const [eliminada] = canciones.splice(index, 1);
    escribirRepositorio(canciones);

    res.json({
        mensaje: "Canción eliminada correctamente",
        cancion: eliminada,
    })

})

app.listen(PORT, () => {
    console.log(`Servidor Express http://localhost:${PORT}`);
})