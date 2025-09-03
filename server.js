const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors()); // Permite requisições do front-end (localhost:3000)

// Conecte ao MongoDB Atlas
mongoose
  .connect(
    "mongodb+srv://tagovertag:1914.001@cluster0.oktspq6.mongodb.net/todolist?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => console.log("Conectado ao MongoDB"))
  .catch((err) => console.error("Erro ao conectar ao MongoDB:", err));

// Schema para Todo
const todoSchema = new mongoose.Schema({
  texto: String,
  concluida: Boolean,
});

const Todo = mongoose.model("Todo", todoSchema);

// Rotas da API
app.get("/todos", async (req, res) => {
  const todos = await Todo.find();
  res.json(todos);
});

app.post("/todos", async (req, res) => {
  const { texto } = req.body;
  if (!texto) return res.status(400).send("Texto da tarefa é obrigatório");
  const novoTodo = new Todo({ texto, concluida: false });
  await novoTodo.save();
  res.json(novoTodo);
});

app.put("/todos/:id", async (req, res) => {
  const { id } = req.params;
  if (!id || !mongoose.isValidObjectId(id)) {
    return res.status(400).send("ID inválido");
  }
  const todo = await Todo.findById(id);
  if (!todo) return res.status(404).send("Tarefa não encontrada");
  todo.concluida = !todo.concluida;
  await todo.save();
  res.json(todo);
});

app.delete("/todos/:id", async (req, res) => {
  const { id } = req.params;
  if (!id || !mongoose.isValidObjectId(id)) {
    return res.status(400).send("ID inválido");
  }
  const todo = await Todo.findByIdAndDelete(id);
  if (!todo) return res.status(404).send("Tarefa não encontrada");
  res.sendStatus(204);
});

app.listen(5000, () => console.log("Servidor rodando na porta 5000"));
