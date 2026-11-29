const GEMINI_API_KEY = "TEMPEL_API_KEY_KAMU_DISINI";

function jalankanKaryawanAI() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Konfigurasi kepribadian (System Prompt) untuk masing-masing akun
  const profilAkun = {
    "Finbi": "Kamu adalah Social Media Specialist untuk akun Finbi. Gaya bahasa: santai, cerdas, relatable buat anak muda, fokus pada literasi keuangan, buku, dan produktivitas. Gunakan struktur hook yang kuat di 3 detik pertama.",
    "Arka": "Kamu adalah Content Creator untuk akun Arka. Gaya bahasa: energik, solutif, inspiratif, dan mudah dipahami. Selalu akhiri dengan Call-to-Action (CTA) yang memicu komentar."
  };

  // Jalankan proses untuk kedua tab (Finbi dan Arka)
  Object.keys(profilAkun).forEach(namaSheet => {
    const sheet = ss.getSheetByName(namaSheet);
    if (!sheet) return;

    const data = sheet.getDataRange().getValues();
    
    // Mulai dari baris ke-2 (index 1) karena baris 1 adalah judul kolom
    for (let i = 1; i < data.length; i++) {
      const topik = data[i][0];
      const format = data[i][1];
      const status = data[i][3];

      // Jika ada topik dan statusnya belum SELESAI, suruh AI kerjakan
      if (topik !== "" && status !== "SELESAI") {
        const prompt = `${profilAkun[namaSheet]}\n\nBuatkan konten dengan topik: "${topik}".\nFormat konten: ${format}.\nSertakan juga ide visual singkat dan 5 hashtag relevan.`;
        
        const hasilAI = panggilGemini(prompt);
        
        // Tulis hasil ke Kolom C dan ubah status di Kolom D
        sheet.getRange(i + 1, 3).setValue(hasilAI);
        sheet.getRange(i + 1, 4).setValue("SELESAI");
      }
    }
  });
}

function panggilGemini(promptText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  const payload = {
    contents: [{ parts: [{ text: promptText }] }]
  };
  
  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  const json = JSON.parse(response.getContentText());
  
  if (json.candidates && json.candidates[0]) {
    return json.candidates[0].content.parts[0].text;
  } else {
    return "Error: " + response.getContentText();
  }
}
