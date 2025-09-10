const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors({ origin: "https://lista-de-tarefas.vercel.app" })); // Permite apenas o front-end hospedado

// Conecte ao MongoDB Atlas usando variável de ambiente
mongoose
  .connect(process.env.MONGODB_URI)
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
  try {
    const todos = await Todo.find();
    res.json(todos);
  } catch (error) {
    console.error("Erro ao buscar tarefas:", error);
    res.status(500).send("Erro interno do servidor");
  }
});

app.post("/todos", async (req, res) => {
  try {
    const { texto } = req.body;
    if (!texto) return res.status(400).send("Texto da tarefa é obrigatório");
    const novoTodo = new Todo({ texto, concluida: false });
    await novoTodo.save();
    res.json(novoTodo);
  } catch (error) {
    console.error("Erro ao adicionar tarefa:", error);
    res.status(500).send("Erro interno do servidor");
  }
});

app.put("/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).send("ID inválido");
    }
    const todo = await Todo.findById(id);
    if (!todo) return res.status(404).send("Tarefa não encontrada");
    todo.concluida = !todo.concluida;
    await todo.save();
    res.json(todo);
  } catch (error) {
    console.error("Erro ao atualizar tarefa:", error);
    res.status(500).send("Erro interno do servidor");
  }
});

app.delete("/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).send("ID inválido");
    }
    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) return res.status(404).send("Tarefa não encontrada");
    res.sendStatus(204);
  } catch (error) {
    console.error("Erro ao remover tarefa:", error);
    res.status(500).send("Erro interno do servidor");
  }
});

app.get("/healthz", (req, res) => {
  res.status(200).send("OK");
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Servidor rodando na porta ${port}`));
