// script.js - Sistem Portofolio Premium Otomatis Terhubung ke Cloudinary Iky

const generalFields = [
    'logo', 'nama', 'deskripsi-singkat', 'deskripsi-lengkap', 'kelahiran', 'status',
    'posisi-1', 'perusahaan-1', 'tahun-1', 'desc-kerja-1', 'whatsapp', 'instagram', 'tiktok', 'facebook', 'theme'
];

// KONFIGURASI SERVER CLOUDINARY IKY
const CLOUD_NAME = "dildq6xaw"; 
const UPLOAD_PRESET = "ml_default"; 

// Initialization
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("admin-form")) {
        initAdminPage();
    } else {
        initLandingPage();
    }
});

// ==========================================
// LOGIKA UNTUK LANDING PAGE (index.html)
// ==========================================
function initLandingPage() {
    const savedTheme = localStorage.getItem('portfolio_theme') || 'dark';
    const bodyEl = document.getElementById('body-theme');
    if (bodyEl) {
        if (savedTheme === 'light') bodyEl.classList.add('theme-light');
        else bodyEl.classList.remove('theme-light');
    }

    // Muat data teks umum & Sosial Media
    generalFields.forEach(field => {
        const value = localStorage.getItem('portfolio_' + field);
        const element = document.getElementById('view-' + field);
        
        if (element && value && value.trim() !== "") {
            if (field === 'whatsapp') {
                element.href = "https://wa.me/" + value.replace(/[^0-9]/g, "");
            } else if (['instagram', 'tiktok', 'facebook'].includes(field)) {
                element.href = value;
                element.style.display = "inline-block"; // Tampilkan kalau ada isinya
            } else if (field !== 'theme') {
                element.innerText = value;
            }
            if (field === 'nama') {
                const footerNama = document.getElementById('view-footer-nama');
                if (footerNama) footerNama.innerText = value;
            }
        }
    });

    // Muat Foto Profil
    const savedFoto = localStorage.getItem('portfolio_foto');
    const viewFotoEl = document.getElementById('view-foto');
    if (viewFotoEl && savedFoto) {
        viewFotoEl.src = savedFoto;
    }

    // Muat Skills
    const skillsContainer = document.getElementById('view-skills-container');
    const savedSkills = JSON.parse(localStorage.getItem('portfolio_skills')) || [];
    if (skillsContainer) {
        skillsContainer.innerHTML = savedSkills.length === 0 ? "<span style='color:#64748b; font-size:9pt;'>Belum ada keahlian diinput.</span>" : "";
        savedSkills.forEach(sk => {
            const badge = document.createElement('span');
            badge.className = 'skill-badge';
            badge.innerText = sk.name || 'Skill';
            skillsContainer.appendChild(badge);
        });
    }

    // Muat Projek Dinamis
    const projectContainer = document.getElementById('view-projek-container');
    const savedProjects = JSON.parse(localStorage.getItem('portfolio_projects')) || [];
    if (projectContainer) {
        projectContainer.innerHTML = "";
        if (savedProjects.length === 0) {
            projectContainer.innerHTML = `<div class="project-card"><div class="project-info"><h3>Belum Ada Projek</h3></div></div>`;
        } else {
            savedProjects.forEach(proj => {
                const projectCard = document.createElement('div');
                projectCard.className = 'project-card';
                projectCard.innerHTML = `
                    <img src="${proj.image || 'https://via.placeholder.com/400x250'}" alt="Project">
                    <div class="project-info">
                        <h3>${proj.title || 'Judul Projek'}</h3>
                        <p>${proj.desc || 'Deskripsi projek...'}</p>
                    </div>`;
                projectContainer.appendChild(projectCard);
            });
        }
    }

    // Muat Pendidikan
    const eduContainer = document.getElementById('view-pendidikan-container');
    const savedEducation = JSON.parse(localStorage.getItem('portfolio_education')) || [];
    if (eduContainer) {
        eduContainer.innerHTML = savedEducation.length === 0 ? "<div class='timeline-item'><h3>Belum Ada Riwayat Pendidikan</h3></div>" : "";
        savedEducation.forEach(edu => {
            const eduItem = document.createElement('div');
            eduItem.className = 'timeline-item';
            eduItem.innerHTML = `<h3>${edu.school || 'Nama Sekolah'}</h3><h4>${edu.major || 'Jurusan'} (${edu.years || 'Tahun'})</h4><p>${edu.note || ''}</p>`;
            eduContainer.appendChild(eduItem);
        });
    }
}

// ==========================================
// LOGIKA UNTUK ADMIN PANEL (admin.html)
// ==========================================
let projectArray = [];
let educationArray = [];
let skillsArray = [];

async function uploadKeCloudinary(file, statusElement) {
    statusElement.innerText = "⏳ Sedang mengupload ke server...";
    statusElement.style.color = "#3b82f6";

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
            method: "POST",
            body: formData
        });
        const data = await response.json();
        if (data.secure_url) {
            statusElement.innerText = "✅ Berhasil terupload!";
            statusElement.style.color = "#10b981";
            return data.secure_url;
        } else {
            statusElement.innerText = "❌ Gagal upload, periksa preset.";
            statusElement.style.color = "#ef4444";
            return null;
        }
    } catch (error) {
        console.error(error);
        statusElement.innerText = "❌ Terjadi kesalahan jaringan.";
        statusElement.style.color = "#ef4444";
        return null;
    }
}

function initAdminPage() {
    const form = document.getElementById("admin-form");
    const btnAddProject = document.getElementById("btn-add-project");
    const btnAddEducation = document.getElementById("btn-add-education");
    const btnAddSkill = document.getElementById("btn-add-skill");

    // Load data teks yang sudah ada
    generalFields.forEach(field => {
        const savedValue = localStorage.getItem('portfolio_' + field);
        const inputElement = document.getElementById('input-' + field);
        if (inputElement && savedValue) {
            inputElement.value = savedValue;
        }
    });

    const savedFotoUrl = localStorage.getItem('portfolio_foto');
    const inputFotoUrl = document.getElementById('input-foto');
    if (inputFotoUrl && savedFotoUrl) {
        inputFotoUrl.value = savedFotoUrl;
    }

    const fileInputFoto = document.getElementById("upload-foto-file");
    if (fileInputFoto) {
        fileInputFoto.addEventListener("change", async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const statusFoto = document.getElementById("upload-status-foto");
            const urlHasil = await uploadKeCloudinary(file, statusFoto);
            if (urlHasil) {
                document.getElementById("input-foto").value = urlHasil;
            }
        });
    }

    projectArray = JSON.parse(localStorage.getItem('portfolio_projects')) || [];
    renderAdminProjects();

    educationArray = JSON.parse(localStorage.getItem('portfolio_education')) || [];
    renderAdminEducation();

    skillsArray = JSON.parse(localStorage.getItem('portfolio_skills')) || [];
    renderAdminSkills();

    if (btnAddProject) btnAddProject.addEventListener("click", () => { projectArray.push({ title: "", desc: "", image: "" }); renderAdminProjects(); });
    if (btnAddEducation) btnAddEducation.addEventListener("click", () => { educationArray.push({ school: "", major: "", years: "", note: "" }); renderAdminEducation(); });
    if (btnAddSkill) btnAddSkill.addEventListener("click", () => { skillsArray.push({ name: "" }); renderAdminSkills(); });

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            generalFields.forEach(field => {
                const inputElement = document.getElementById('input-' + field);
                if (inputElement) {
                    localStorage.setItem('portfolio_' + field, inputElement.value);
                }
            });

            const linkFoto = document.getElementById("input-foto").value;
            localStorage.setItem('portfolio_foto', linkFoto);

            const projectItems = document.querySelectorAll('.admin-project-item');
            const updatedProjects = [];
            projectItems.forEach(item => {
                updatedProjects.push({
                    title: item.querySelector('.proj-title').value,
                    desc: item.querySelector('.proj-desc').value,
                    image: item.querySelector('.proj-img-url').value
                });
            });
            localStorage.setItem('portfolio_projects', JSON.stringify(updatedProjects));

            const eduItems = document.querySelectorAll('.admin-edu-item');
            const updatedEducation = [];
            eduItems.forEach(item => {
                updatedEducation.push({
                    school: item.querySelector('.edu-school').value,
                    major: item.querySelector('.edu-major').value,
                    years: item.querySelector('.edu-years').value,
                    note: item.querySelector('.edu-note').value
                });
            });
            localStorage.setItem('portfolio_education', JSON.stringify(updatedEducation));

            const skillItems = document.querySelectorAll('.admin-skill-item');
            const updatedSkills = [];
            skillItems.forEach(item => {
                updatedSkills.push({ name: item.querySelector('.skill-name').value });
            });
            localStorage.setItem('portfolio_skills', JSON.stringify(updatedSkills));

            alert("🎉 Sempurna! Seluruh konten, foto, dan link sosial media berhasil tersimpan!");
        });
    }
}

function renderAdminProjects() {
    const projectListDiv = document.getElementById("project-list");
    if (!projectListDiv) return;
    projectListDiv.innerHTML = projectArray.length === 0 ? "<p style='color:#64748b; font-size:10pt; margin-bottom:10px;'>Belum ada projek.</p>" : "";
    
    projectArray.forEach((proj, index) => {
        const projItem = document.createElement('div');
        projItem.className = 'admin-project-item';
        projItem.style = "background: #f8fafc; border: 1px dashed #cbd5e1; padding: 15px; border-radius: 8px; margin-bottom: 15px;";
        projItem.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <strong style="font-size: 11pt; color: #10b981;">Projek #${index + 1}</strong>
                <button type="button" onclick="deleteProject(${index})" style="background: #ef4444; color: white; border: none; padding: 4px 10px; border-radius: 4px; cursor: pointer;">🗑️ Hapus</button>
            </div>
            <input type="text" class="proj-title" value="${proj.title || ''}" placeholder="Nama projek" style="margin-bottom:8px;">
            
            <label style="font-size:9pt; font-weight:600; display:block; margin-bottom:4px;">Upload Gambar Projek:</label>
            <input type="file" class="proj-file-input-${index}" accept="image/*" style="margin-bottom:8px;">
            <input type="text" class="proj-img-url" value="${proj.image || ''}" readonly placeholder="URL Gambar projek otomatis..." style="background:#e2e8f0; font-size:9pt; margin-bottom:8px;">
            <small class="proj-status-${index}" style="display:block; margin-bottom:8px; font-weight:bold; color:#64748b;"></small>

            <textarea class="proj-desc" rows="2" placeholder="Deskripsi projek">${proj.desc || ''}</textarea>
        `;
        projectListDiv.appendChild(projItem);

        const fileInput = projItem.querySelector(`.proj-file-input-${index}`);
        if (fileInput) {
            fileInput.addEventListener("change", async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const statusLabel = projItem.querySelector(`.proj-status-${index}`);
                const urlHasil = await uploadKeCloudinary(file, statusLabel);
                if (urlHasil) {
                    projItem.querySelector('.proj-img-url').value = urlHasil;
                }
            });
        }
    });
}

function renderAdminEducation() {
    const eduListDiv = document.getElementById("education-list");
    if (!eduListDiv) return;
    eduListDiv.innerHTML = educationArray.length === 0 ? "<p style='color:#64748b; font-size:10pt; margin-bottom:10px;'>Belum ada riwayat pendidikan.</p>" : "";
    educationArray.forEach((edu, index) => {
        const eduItem = document.createElement('div');
        eduItem.className = 'admin-edu-item';
        eduItem.style = "background: #f8fafc; border: 1px dashed #cbd5e1; padding: 15px; border-radius: 8px; margin-bottom: 15px;";
        eduItem.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <strong style="font-size: 11pt; color: #2563eb;">Pendidikan #${index + 1}</strong>
                <button type="button" onclick="deleteEducation(${index})" style="background: #ef4444; color: white; border: none; padding: 4px 10px; border-radius: 4px; cursor: pointer;">🗑️ Hapus</button>
            </div>
            <input type="text" class="edu-school" value="${edu.school || ''}" placeholder="Nama Sekolah/Kampus" style="margin-bottom:8px;">
            <input type="text" class="edu-major" value="${edu.major || ''}" placeholder="Jurusan" style="margin-bottom:8px;">
            <input type="text" class="edu-years" value="${edu.years || ''}" placeholder="Tahun" style="margin-bottom:8px;">
            <textarea class="edu-note" rows="2" placeholder="Catatan tambahan">${edu.note || ''}</textarea>
        `;
        eduListDiv.appendChild(eduItem);
    });
}

function renderAdminSkills() {
    const skillsListDiv = document.getElementById("skills-list");
    if (!skillsListDiv) return;
    skillsListDiv.innerHTML = skillsArray.length === 0 ? "<p style='color:#64748b; font-size:10pt; margin-bottom:10px;'>Belum ada keahlian ditambahkan.</p>" : "";
    skillsArray.forEach((sk, index) => {
        const skItem = document.createElement('div');
        skItem.className = 'admin-skill-item';
        skItem.style = "display: flex; gap: 10px; align-items: center; margin-bottom: 8px;";
        skItem.innerHTML = `
            <input type="text" class="skill-name" value="${sk.name || ''}" placeholder="Contoh: Canva / CapCut" style="margin:0;">
            <button type="button" onclick="deleteSkill(${index})" style="background: #ef4444; color: white; border: none; padding: 10px; border-radius: 6px; cursor: pointer;">🗑️</button>
        `;
        skillsListDiv.appendChild(skItem);
    });
}

window.deleteProject = function(index) {
    const projectItems = document.querySelectorAll('.admin-project-item');
    projectArray = [];
    projectItems.forEach(item => {
        projectArray.push({ title: item.querySelector('.proj-title').value, desc: item.querySelector('.proj-desc').value, image: item.querySelector('.proj-img-url').value });
    });
    projectArray.splice(index, 1);
    renderAdminProjects();
};

window.deleteEducation = function(index) {
    const eduItems = document.querySelectorAll('.admin-edu-item');
    educationArray = [];
    eduItems.forEach(item => {
        educationArray.push({ school: item.querySelector('.edu-school').value, major: item.querySelector('.edu-major').value, years: item.querySelector('.edu-years').value, note: item.querySelector('.edu-note').value });
    });
    educationArray.splice(index, 1);
    renderAdminEducation();
};

window.deleteSkill = function(index) {
    const skillItems = document.querySelectorAll('.admin-skill-item');
    skillsArray = [];
    skillItems.forEach(item => {
        skillsArray.push({ name: item.querySelector('.skill-name').value });
    });
    skillsArray.splice(index, 1);
    renderAdminSkills();
};