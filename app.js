// Importações via CDN do Firebase v9+
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

// Suas credenciais do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyC27Pko9xopnp54mngVtMRzSKt7E9jhNMw",
  authDomain: "torneio-39033.firebaseapp.com",
  projectId: "torneio-39033",
  storageBucket: "torneio-39033.firebasestorage.app",
  messagingSenderId: "786407779664",
  appId: "1:786407779664:web:8aa2f1e188554592381055"
};

// Inicializa o Firebase e o Banco de Dados (Firestore)
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- LÓGICA DE NAVEGAÇÃO ---
// Tornando a função global para o HTML conseguir acessá-la
window.showSection = function(sectionId) {
    const sections = document.querySelectorAll('main section');
    sections.forEach(sec => sec.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';
};

// --- LÓGICA DE BANCO DE DADOS (FIREBASE) ---

// 1. Salvar uma nova Modalidade no Firebase
document.getElementById('form-modalidade').addEventListener('submit', async function(e) {
    e.preventDefault();
    const nomeInput = document.getElementById('nome-modalidade');
    const botaoSubmit = this.querySelector('button');
    
    botaoSubmit.innerText = "Salvando...";

    try {
        await addDoc(collection(db, "modalidades"), {
            nome: nomeInput.value,
            dataCadastro: new Date()
        });
        
        this.reset();
        carregarModalidades(); // Atualiza a lista automaticamente após salvar
    } catch (erro) {
        console.error("Erro ao adicionar documento: ", erro);
        alert("Erro ao salvar. Verifique se as permissões do Firestore (Rules) estão liberadas para leitura e escrita.");
    } finally {
        botaoSubmit.innerText = "Salvar Modalidade";
    }
});

// 2. Buscar as Modalidades do Firebase e exibir na tela
async function carregarModalidades() {
    const lista = document.getElementById('lista-modalidades');
    lista.innerHTML = '<em>Carregando dados...</em>';

    try {
        // Busca as modalidades ordenando pela data de cadastro (mais antigas primeiro)
        const q = query(collection(db, "modalidades"), orderBy("dataCadastro", "asc"));
        const querySnapshot = await getDocs(q);
        
        lista.innerHTML = ''; 
        let contador = 0;
        
        querySnapshot.forEach((doc) => {
            const modalidade = doc.data();
            lista.innerHTML += `<li>🎮 ${modalidade.nome}</li>`;
            contador++;
        });

        // Atualiza estatísticas no Visão Geral
        document.getElementById('total-modalidades').innerText = contador;

        if (contador === 0) {
            lista.innerHTML = '<em>Nenhuma modalidade cadastrada ainda.</em>';
        }

    } catch (erro) {
        console.error("Erro ao buscar modalidades: ", erro);
        lista.innerHTML = '<em style="color: #ef4444;">Erro de conexão com o banco de dados.</em>';
    }
}

// Inicializa buscando os dados assim que a página carregar
window.onload = () => {
    carregarModalidades();
};