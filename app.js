import express from 'express';
import cors from 'cors';
import { conectarBanco } from "./config/mongo-config.js";
import bcrypt from 'bcrypt';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const collection = await conectarBanco();

// Guarda os hashes de acesso em caso de multiplos usuarios logados
const objetoPermissao = {
    indice: null,
    permissao: "Não autorizado"
}
const permissao = [objetoPermissao];

app.post('/api/v1/login', async (req, res) => {

    try {
        const { email, senha } = req.body;

        const validaEmail = await collection.findOne({ email: email });

        // Valida se a senha é igual a hash
        const ValidaUsuario = await bcrypt.compare(`${senha}`, validaEmail.hash);

        // Valida se o usuario é valido
        if (ValidaUsuario === null || ValidaUsuario === false) {
            return res.status(401).json({ mensagem: "E-mail ou senha incorretos!", permissao: { indice: 0, permissao: "0" } });
        }
        // Adiciona a hash de acesso mais o indice do array para o usuario logado
        // poder encontrar a hash de permissão correta.
        permissao.push({
            indice: 0,
            permissao: await bcrypt.hash(new Date().toISOString(), 10),
        });
        permissao[permissao.length - 1].indice = permissao.length - 1;

        return res.status(200).json({ mensagem: "Usuario logado com sucesso", permissao: permissao[permissao.length - 1] });

    } catch (error) {
        return res.status(500).json({ mensagem: "Erro no servido", erro: error });
    }

});
//Envia o hash de permissão para o usuário logado.
app.get("/api/v1/permissao", (req, res) => {
    return res.status(200).json({ permissao: permissao });
});

app.listen(PORT, () => {
    console.log(`Servidor de login ativo na porta ${PORT}`);
});


