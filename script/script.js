class foto {
    constructor(url, legenda, lat, lon){
        this.url = url;
        this.legenda = legenda;
        this.localizacao = { lat: parseFloat(lat), lon: parseFloat(lon) };
        this.dataCriacao = new Date();
    }

    obterCoordenadas(){
        if (isNaN(this.localizacao.lat) || isNaN(this.localizacao.lon)) {
            return "Coordenadas não informadas";
        }
        return `Lat: ${this.localizacao.lat.toFixed(2)}, Lon: ${this.localizacao.lon.toFixed(2)}`;
    }

    get resumo(){
        return `Capturada em: ${this.dataCriacao.toLocaleDateString('pt-BR')}`;
    }
}

// Elementos do DOM
const btnAdicionar = document.querySelector('#btn-adicionar');
const btnGeo = document.querySelector('#btn-geo');
const btnCamera = document.querySelector('#btn-camera');
const video = document.querySelector('#video');
const canvas = document.querySelector('#canvas');
const iptUrl = document.querySelector('#ipt-url');
const galeria = document.querySelector('#galeria');

let streamLocal = null;

// Lógica da câmera
btnCamera.addEventListener('click', async () => {
    if (!streamLocal) {
        try {
            streamLocal = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            video.srcObject = streamLocal;
            video.classList.remove('hidden');
            btnCamera.textContent = "📸 Tirar Foto";
            btnCamera.style.background = "var(--camera-active)"; 
            btnCamera.style.color = "#ffffff";
        } catch (erro) {
            alert("Não foi possível acessar a câmera.");
            console.error(erro);
        }
    } else {
        const ctx = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const fotoBase64 = canvas.toDataURL('image/jpeg');
        iptUrl.value = fotoBase64;

        streamLocal.getTracks().forEach(track => track.stop());
        streamLocal = null;
        
        video.classList.add('hidden');
        btnCamera.textContent = "📷 Reativar Câmera";
        btnCamera.style.background = ""; 
        btnCamera.style.color = "";
    }
});

// Geolocalização
btnGeo.addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Seu navegador não suporta geolocalização.');
        return;
    }
    btnGeo.textContent = "Buscando...";
    btnGeo.disabled = true;

    navigator.geolocation.getCurrentPosition(
        (posicao) => {
            document.querySelector('#ipt-lat').value = posicao.coords.latitude;
            document.querySelector('#ipt-lon').value = posicao.coords.longitude;
            btnGeo.textContent = "📍 Capturado!";
            btnGeo.disabled = false;
            setTimeout(() => { btnGeo.textContent = "📍 Usar Minha Localização"; }, 3000);
        },
        () => {
            alert('Erro ao obter localização.');
            btnGeo.textContent = "📍 Usar Minha Localização";
            btnGeo.disabled = false;
        }
    );
});

// Adicionar card ao mural
btnAdicionar.addEventListener('click', () => {
    const url = iptUrl.value.trim();
    const legenda = document.querySelector('#ipt-legenda').value.trim();
    const lat = document.querySelector('#ipt-lat').value;
    const lon = document.querySelector('#ipt-lon').value;

    if (!url || !legenda) {
        alert('É necessário ter uma imagem (URL ou Câmera) e uma Legenda!');
        return;
    }

    const novaFoto = new foto(url, legenda, lat || 0, lon || 0);

    const card = document.createElement('div');
    card.className = 'card-foto';
    
    // Container de coordenadas + botão excluir
    card.innerHTML = `
        <img src="${novaFoto.url}" alt="${novaFoto.legenda}">
        <div class="card-info">
            <h3>${novaFoto.legenda}</h3>
            <p>${novaFoto.resumo}</p>
            <div class="card-footer">
                <span>📍 ${novaFoto.obterCoordenadas()}</span>
                <button type="button" class="btn-excluir">🗑️ Excluir</button>
            </div>
        </div>
    `;

    // Lógica que escuta o clique no botão de excluir interno deste card e remove o card do DOM
    const botaoExcluir = card.querySelector('.btn-excluir');
    botaoExcluir.addEventListener('click', () => {
        card.remove();
    });

    galeria.appendChild(card);

    // Limpa tudo
    document.querySelectorAll('.form-card input').forEach(input => input.value = '');
});