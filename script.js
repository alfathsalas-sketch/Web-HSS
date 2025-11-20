// script.js

// --- 1. FUNGSI LOGIKA AI (Simulasi Gemini) ---
// Fungsi ini mensimulasikan respon cerdas untuk konsultasi & analisis aktivitas
function mockGeminiConsultation(berat, tinggi, penyakit, riwayat) {
    let imt = berat / ((tinggi/100)**2);
    let statusGizi = imt > 25 ? "Overweight" : (imt < 18.5 ? "Underweight" : "Ideal");
    
    let solusiMakanan = "";
    let solusiOlahraga = "";

    // Logika Makanan
    if (statusGizi === "Overweight") {
        solusiMakanan = "Kurangi asupan karbohidrat sederhana (nasi putih berlebih, gula). Perbanyak serat dari sayuran hijau, dan protein tanpa lemak (dada ayam, ikan). Hindari gorengan.";
    } else if (statusGizi === "Underweight") {
        solusiMakanan = "Tingkatkan asupan kalori sehat (alpukat, kacang-kacangan, daging merah, telur). Makan lebih sering dengan porsi kecil namun padat gizi.";
    } else {
        solusiMakanan = "Pertahankan pola makan gizi seimbang 'Isi Piringku'. Pastikan hidrasi air putih minimal 2 liter sehari.";
    }

    // Logika Penyakit
    if (penyakit && penyakit.toLowerCase().includes('maag')) {
        solusiMakanan += " <br><b>Catatan Maag:</b> Hindari makanan pedas, asam, dan kopi. Jangan telat makan.";
    }

    // Logika Olahraga
    if (riwayat.toLowerCase().includes('jarang')) {
        solusiOlahraga = "Mulai dengan jalan kaki cepat 30 menit setiap hari atau berenang ringan. Jangan langsung olahraga berat.";
    } else {
        solusiOlahraga = "Kombinasikan Cardio (Lari/Sepeda) dengan latihan beban tubuh (Push up/Sit up) untuk menjaga massa otot.";
    }

    return { status: statusGizi, makanan: solusiMakanan, olahraga: solusiOlahraga };
}

function mockGeminiActivityAnalysis(jenis, jarak, waktu) {
    // Analisis kelebihan/kekurangan aktivitas
    let kelebihan = "", kekurangan = "", saran = "";
    let reps = parseFloat(jarak); // Bisa jarak (km) atau repetisi

    if (['Lari', 'Bersepeda', 'Renang'].includes(jenis)) {
        // Kardio
        if (waktu > 30) {
            kelebihan = "Durasi sangat baik untuk pembakaran lemak & kesehatan jantung.";
            kekurangan = "Risiko dehidrasi tinggi.";
            saran = "Pastikan minum air isotonik setelah sesi ini.";
        } else {
            kelebihan = "Bagus untuk pemanasan atau menjaga rutinitas.";
            kekurangan = "Belum mencapai zona pembakaran lemak optimal.";
            saran = "Coba tambah durasi minimal 10 menit lagi besok.";
        }
    } else {
        // Latihan Beban (Push up, dll)
        if (reps > 20) {
            kelebihan = "Endurance otot sangat kuat.";
            kekurangan = "Mungkin teknik (form) menjadi korbannya jika terlalu cepat.";
            saran = "Fokus pada tempo gerakan lambat agar otot lebih berkontraksi.";
        } else {
            kelebihan = "Awal yang baik untuk membentuk otot.";
            kekurangan = "Volume latihan masih kurang untuk hipertropi.";
            saran = "Lakukan 3 set dengan istirahat 60 detik antar set.";
        }
    }
    return { kelebihan, kekurangan, saran };
}

// --- 2. MANAJEMEN AUTH (LOGIN) ---
function handleLogin() {
    const email = document.getElementById('l-email').value;
    const nama = document.getElementById('l-nama').value;
    const tgl = document.getElementById('l-tgl').value;

    if(!email || !nama || !tgl) { alert("Harap isi semua data!"); return; }

    const user = { email, nama, tgl };
    localStorage.setItem('hss_user', JSON.stringify(user));
    window.location.href = 'dashboard.html';
}

function checkAuth() {
    const user = localStorage.getItem('hss_user');
    if (!user) {
        // Jika belum login, dan bukan di halaman index, lempar ke index
        if (!window.location.pathname.endsWith('index.html')) {
            window.location.href = 'index.html';
        }
    } else {
        // Jika sudah login, tapi buka halaman index, lempar ke dashboard
        if (window.location.pathname.endsWith('index.html')) {
            window.location.href = 'dashboard.html';
        }
    }
    return user ? JSON.parse(user) : null;
}

function logout() {
    localStorage.removeItem('hss_user');
    localStorage.removeItem('hss_activities'); // Opsional: Hapus history saat logout
    window.location.href = 'index.html';
}

// --- 3. LOGIKA HALAMAN ---

// Load Dashboard (Progress)
function loadDashboardData() {
    const user = checkAuth();
    document.getElementById('user-greet').innerText = user.nama;

    const list = document.getElementById('progress-container');
    const history = JSON.parse(localStorage.getItem('hss_activities')) || [];

    if (history.length === 0) {
        list.innerHTML = "<p style='text-align:center; margin-top:20px;'>Belum ada aktivitas. Yuk mulai olahraga!</p>";
        return;
    }

    list.innerHTML = '';
    // Tampilkan aktivitas terbaru di atas
    history.reverse().forEach(item => {
        let satuan = ['Lari','Bersepeda','Renang'].includes(item.jenis) ? 'KM' : 'Reps';
        
        list.innerHTML += `
        <div class="card activity-item">
            <div style="display:flex; justify-content:space-between;">
                <strong>🏃 ${item.jenis}</strong>
                <small>${item.tanggal}</small>
            </div>
            <div style="margin: 5px 0; font-size:0.9rem;">
                <span>📊 ${item.jarak} ${satuan}</span> | 
                <span>⏱️ ${item.waktu} Menit</span>
            </div>
            <div class="analysis-result">
                <p><span class="tag-plus">Kelebihan:</span> ${item.analisis.kelebihan}</p>
                <p><span class="tag-minus">Kekurangan:</span> ${item.analisis.kekurangan}</p>
                <p><span class="tag-idea">Saran:</span> ${item.analisis.saran}</p>
            </div>
        </div>
        `;
    });
}

// Save Activity
function saveActivity() {
    const jenis = document.getElementById('act-jenis').value;
    const jarak = document.getElementById('act-jarak').value;
    const waktu = document.getElementById('act-waktu').value;

    if (!jarak || !waktu) { alert("Lengkapi data kegiatan!"); return; }

    // 1. Proses AI Analysis
    const analisis = mockGeminiActivityAnalysis(jenis, jarak, waktu);

    // 2. Buat Object Data
    const newActivity = {
        id: Date.now(),
        tanggal: new Date().toLocaleDateString(),
        jenis, jarak, waktu,
        analisis
    };

    // 3. Simpan ke LocalStorage
    let history = JSON.parse(localStorage.getItem('hss_activities')) || [];
    history.push(newActivity);
    localStorage.setItem('hss_activities', JSON.stringify(history));

    alert("Kegiatan berhasil disimpan & dianalisis!");
    window.location.href = 'dashboard.html'; // Kembali ke progress
}

// Consult Processing
function processConsult() {
    const tb = document.getElementById('c-tb').value;
    const bb = document.getElementById('c-bb').value;
    const penyakit = document.getElementById('c-penyakit').value;
    const riwayat = document.getElementById('c-riwayat').value;

    if (!tb || !bb) { alert("Tinggi dan Berat Badan wajib diisi!"); return; }

    // Panggil AI Logic
    const result = mockGeminiConsultation(bb, tb, penyakit, riwayat);

    // Isi Modal
    document.getElementById('res-status').innerText = result.status;
    document.getElementById('res-makanan').innerHTML = result.makanan;
    document.getElementById('res-olahraga').innerText = result.olahraga;

    // Tampilkan Modal
    document.getElementById('consultModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('consultModal').style.display = 'none';
}

// Load Profile Display
function loadProfileData() {
    const user = checkAuth();
    document.getElementById('p-nama').value = user.nama;
    document.getElementById('p-email').value = user.email;
    document.getElementById('p-tgl').value = user.tgl;
}

// Global Init
window.onload = function() {
    // Cek halaman mana yang aktif
    const path = window.location.pathname;
    if (path.includes('index.html')) checkAuth(); 
    else if (path.includes('dashboard.html')) loadDashboardData();
    else if (path.includes('profile.html')) loadProfileData();
    else checkAuth(); // Halaman lain cek login saja
};