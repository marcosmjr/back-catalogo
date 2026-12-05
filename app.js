import express from 'express';
import cors from 'cors';
import { conectarBanco } from './config/mongo-config.js'
//import crypto from "crypto";

import { ObjectId } from 'mongodb';

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

const collection = await conectarBanco();

//Cadastro de filmes
app.post('/api/v1/filmes', async (req, res) => {

    try {
        let resposta = [];
        const {
            titulo,
            diretor,
            anoLancamento,
            genero,
            duracaoMinutos,
            sinopse
        } = req.body;

        const dataAtual = new Date().getFullYear();

        if (anoLancamento < 1895 || anoLancamento > (dataAtual + 2)) {
            return res.status(400).json({ mensagem: "O ano de lançamento é invalido" });
        }

        const validaDados = await collection.findOne({ titulo: titulo });

        if (validaDados === null) {

            //  const id = crypto.createHash('sha256').update(titulo).digest('hex');

            resposta = await collection.insertOne({
                // id: id,
                titulo,
                diretor,
                anoLancamento,
                genero,
                duracaoMinutos,
                sinopse,
                criadoEm: new Date()
            });
        } else {
            return res.status(409).json({ mensagem: "O cadastro já existe", resposta });

        }

        return res.status(201).json({ mensagem: "Cadastro realizado com sucesso", resposta });

    } catch (error) {
        return res.status(500).json({ mensagem: "Erro no servidor", erro: error });
    }
});

//Busca o catalogo completo de filmes
app.get("/api/v1/filmes", async (req, res) => {
    try {

        const catalogo = await collection.find({}).toArray();

        if (catalogo.length > 0) {
            return res.status(200).json(catalogo);
        } else {
            return res.status(404).json({ mensagem: "Registro não encontrado", catalogo });
        }

    } catch (erro) {
        return res.status(500).json({ menssagem: "Erro no servido", erro: erro });
    }


});


//Busca filme por id
app.get("/api/v1/filmes/:id", async (req, res) => {
    try {
        const id = new ObjectId(req.params.id);
        const registro = await collection.find({ _id: id }).toArray();


        if (registro.length > 0) {
            return res.status(200).json(registro);
        } else {
            return res.status(404).json({ mensagem: "Registro não encontrado", registro });
        }


    } catch (erro) {
        return res.status(500).json({ menssagem: "Erro no servido", erro });
    }

});

//Atualiza o catalogo
app.put("/api/v1/filmes/:id", async (req, res) => {
    try {
        const id = new ObjectId(req.params.id);
        const camposParaAtualizar = {};
        const dados = req.body;

        for (const [chave, valor] of Object.entries(dados)) {
            if (valor !== null && valor !== undefined && valor !== "") {
                camposParaAtualizar[chave] = valor;
            } else {
                continue;
            }
        }

        const resultado = await collection.updateOne({ _id: id }, { $set: camposParaAtualizar });

        if (resultado.modifiedCount === 0) {
            return res.status(200).json({ Menssagem: "Nada para ser atualizado", resultado });
        }

        if (resultado.modifiedCount === 1) {
            return res.status(200).json({ Menssagem: "Catalogo atualizado com sucesso", resultado });

        }

    } catch (erro) {
        return res.status(500).json({ menssagem: "Erro no servido", erro });
    }

});

app.delete("/api/v1/filmes/:id", async (req, res) => {
    try {
        const id = new ObjectId(req.params.id);
        const resposta = await collection.deleteOne({ _id: id });

        if (resposta.deletedCount === 0) {
            return res.status(200).json({ mensagem: "Registro não encontrado", resposta });
        }

        if (resposta.deletedCount === 1) {
            return res.status(200).json({ mensagem: "Registro deletado com sucesso", resposta });
        }

    } catch (erro) {
        return res.status(500).json({ menssagem: "Erro no servido", erro });
    }

})

app.listen(PORT, () => {
    console.log(`Servidor de Cadastro ativo na porta ${PORT}`);
});