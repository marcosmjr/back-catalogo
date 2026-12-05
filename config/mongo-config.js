import { MongoClient } from 'mongodb';

export const conectarBanco = async () => {
    // Configuração do MongoDB
    const url = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
    const client = new MongoClient(url);
    const dbName = 'SenaiBackend';
    let collection;

    // Conecta ao banco de dados uma única vez ao iniciar o servidor
    try {
        await client.connect();
        const db = client.db(dbName);
        collection = db.collection('usuarios');
        console.log('✅ Conectado ao MongoDB com sucesso!');
    } catch (error) {
        console.error('❌ Erro ao conectar ao MongoDB:', error);
    }

    return collection;
}
