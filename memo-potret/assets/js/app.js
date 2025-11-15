(function () {

  const LS_KEY = 'mp_reservations_v1';

  function load() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function save(list) {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }

  function genId() {
    return 'MP' + Date.now().toString().slice(-6) + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  // ======================================================
  // GALERI
  // ======================================================
  const galleryGrid = document.getElementById('galleryGrid');
  if (galleryGrid) {
    const images = [
      'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e',
      'https://images.unsplash.com/photo-1542144582-1ba00456b5d5',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d',
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9',
      'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2'
    ];

    galleryGrid.innerHTML = images
      .map(src => `
        <div class="col-md-4">
          <img src="${src}" class="img-fluid rounded-3 shadow-sm gallery-thumb">
        </div>
      `)
      .join('');

    galleryGrid.querySelectorAll("img").forEach(img => {
      img.addEventListener("click", () => {
        const modal = new bootstrap.Modal(document.getElementById("lightbox"));
        document.getElementById("lightboxImg").src = img.src;
        modal.show();
      });
    });
  }

  // ======================================================
  // BOOKING PAGE SCRIPT
  // ======================================================
  const formPage = document.getElementById('bookingFormPage');
  if (formPage) {

    const listBookings = document.getElementById('listBookings');
    const dateFb = document.getElementById('b_date_fb');

    function renderList() {
      const items = load();
      if (items.length === 0) {
        listBookings.innerHTML = '<div class="small text-muted">Belum ada reservasi.</div>';
        return;
      }

      listBookings.innerHTML = items
        .map(b => `
          <div class="mb-2 p-2 border rounded-2">
            <div class="fw-bold">${b.name}</div>
            <div class="small text-muted">${b.paket} • ${b.date} • ID:${b.id} • ${b.status}</div>
          </div>
        `)
        .join('');
    }

    function dateAvailable(d) {
      const items = load();
      return !items.some(x => x.date === d && (x.status === 'pending' || x.status === 'confirmed'));
    }

    document.getElementById('b_date').addEventListener('change', function () {
      if (!dateAvailable(this.value)) {
        dateFb.classList.remove('d-none');
      } else {
        dateFb.classList.add('d-none');
      }
    });

    formPage.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('b_name').value.trim();
      const phone = document.getElementById('b_phone').value.trim();
      const email = document.getElementById('b_email').value.trim();
      const paket = document.getElementById('b_paket').value;
      const date = document.getElementById('b_date').value;
      const location = document.getElementById('b_location').value;
      const note = document.getElementById('b_note').value;

      if (!dateAvailable(date)) {
        alert("Tanggal sudah dipesan!");
        return;
      }

      const id = genId();

      const b = {
        id,
        name,
        phone,
        email,
        paket,
        date,
        location,
        note,
        createdAt: new Date().toISOString(),
        status: "pending",
        dp: null
      };

      const list = load();
      list.push(b);
      save(list);

      renderList();
      formPage.reset();

      alert("Booking berhasil!\nID Booking Anda: " + id);
    });

    renderList();
  }

  // ======================================================
  // KONTAK - UPLOAD DP
  // ======================================================
  const kontakUploadBtn = document.getElementById("kontakUploadBtn");
  if (kontakUploadBtn) {

    kontakUploadBtn.addEventListener("click", () => {
      const id = document.getElementById("kontakBookingId").value.trim();
      const fileEl = document.getElementById("kontakDpFile");
      const msg = document.getElementById("kontakMsg");

      if (!id) {
        msg.innerText = "Masukkan ID booking.";
        return;
      }

      const list = load();
      const b = list.find(x => x.id === id);

      if (!b) {
        msg.innerText = "ID booking tidak ditemukan.";
        return;
      }

      const file = fileEl.files[0];
      if (!file) {
        msg.innerText = "Pilih file bukti DP.";
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        b.dp = reader.result;
        b.status = "pending";

        save(list);

        msg.innerHTML = "Bukti DP berhasil diupload! (simulasi)";
        document.getElementById("kontakBookingId").value = "";
        fileEl.value = "";
      };

      reader.readAsDataURL(file);
    });
  }

})();
