// ✅ ตัวแปรหลัก
const courseList = document.getElementById("courseList");
const addCourseBtn = document.getElementById("addCourseBtn");

let courseCount = 0;

// ✅ โหลดข้อมูลจากฐานข้อมูลเมื่อเปิดหน้า
window.addEventListener("load", loadCourses);

// ✅ ปุ่มฟ้า: เพิ่มวิชาใหม่
addCourseBtn.addEventListener("click", () => {
  courseCount++;

  const placeholder = courseList.querySelector(".placeholder");
  if (placeholder) placeholder.remove();

  const courseCard = document.createElement("div");
  courseCard.classList.add("course-card");
  courseCard.innerHTML = generateCourseHTML(`วิชาใหม่ ${courseCount}`);
  courseList.appendChild(courseCard);

  activateAllSystems(courseCard);
});

// ✅ โหลดรายวิชาจากฐานข้อมูล

async function loadCourses() {
  try {
    const res = await fetch("http://localhost:3000/api/schedule");
    const data = await res.json();
    courseList.innerHTML = "";

    if (!data || data.length === 0) {
      courseList.innerHTML = `<p class="placeholder">ยังไม่มีรายวิชาในระบบ กรุณากด “+ เพิ่มข้อมูล”</p>`;
      return;
    }

    data.forEach((item) => {
      const card = document.createElement("div");
      card.classList.add("course-card");
      card.dataset.id = item.id;

      card.innerHTML = `
        <div class="course-header">
          <h3 class="subject-name" style="cursor:pointer; color:#007bff;">${item.subject}</h3>
          <div>
            <button class="edit-btn">แก้ไขข้อมูล</button>
            <button class="delete-btn">ลบ</button>
          </div>
        </div>
        <p>📅 ${item.day || "-"} | ⏰ ${item.time || "-"}</p>
      `;

      // ✅ กดชื่อวิชา → แสดงรายละเอียดแบบอ่านอย่างเดียว
      card.querySelector(".subject-name").addEventListener("click", () => {
        toggleDetailSection(card, item);
      });

      courseList.appendChild(card);
      addCourseEditDelete(card);
    });
  } catch (err) {
    console.error("โหลดข้อมูลล้มเหลว:", err);
  }
    createWeeklyGrid("weeklySchedule");

  fetch("/api/schedule")
    .then(res => res.json())
    .then(data => renderScheduleBlocks("weeklySchedule", data));
    enableLiveSearch();
}

// ✅ แสดง/ซ่อนรายละเอียดเมื่อกดชื่อวิชา
function toggleDetailSection(card, item) {
  let detailDiv = card.querySelector(".detail-section");

  // ถ้ามีแล้วให้ซ่อน/แสดง
  if (detailDiv) {
    detailDiv.classList.toggle("hidden");
    return;
  }

  // ถ้ายังไม่มี → สร้างใหม่
  detailDiv = document.createElement("div");
  detailDiv.classList.add("detail-section");
  detailDiv.style.marginTop = "10px";
  detailDiv.style.padding = "10px";
  detailDiv.style.border = "1px solid #ddd";
  detailDiv.style.borderRadius = "10px";
  detailDiv.style.background = "#f9f9f9";

  detailDiv.innerHTML = `
    <p><strong>ชื่อวิชา:</strong> ${item.subject || "-"}</p>
    <p><strong>หน่วยกิต:</strong> ${item.credit || "-"}</p>
    <p><strong>วันที่เรียน:</strong> ${item.day || "-"}</p>
    <p><strong>เวลาเรียน:</strong> ${item.time || "-"}</p>
    <p><strong>อาจารย์ผู้สอน:</strong> ${item.teacher || "-"}</p>
  `;

  card.appendChild(detailDiv);
}

// ✅ ฟังก์ชันสร้าง HTML สำหรับการ์ดใหม่
function generateCourseHTML(title) {
  const index = ++courseCount;
  return `
    <div class="course-header">
      <h3>${title}</h3>
      <div>
        <button class="edit-btn">แก้ไขชื่อ</button>
        <button class="delete-btn">ลบ</button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="tabs main-tabs">
      <button class="tab-btn active" data-tab="tab1-${index}">รายละเอียดวิชา</button>
      <button class="tab-btn" data-tab="tab2-${index}">แสดงตารางเรียน</button>
      <button class="tab-btn" data-tab="tab3-${index}">วิธีการคิดคะแนน</button>
      <button class="tab-btn" data-tab="tab4-${index}">ชิ้นงานเก็บคะแนน</button>
    </div>

    <!-- Tab 1 -->
    <div id="tab1-${index}" class="tab-content active">
      <h4>รายละเอียดวิชา</h4>
      <form class="course-detail-form">
        <label>ชื่อวิชา:</label>
        <input type="text" name="courseName"><br>
        <label>หน่วยกิต:</label>
        <input type="number" name="credit"><br>
      <label>วันที่เรียน:</label>
      <select name="day">
        <option value="">-- เลือกวัน --</option>
        <option value="จันทร์">จันทร์</option>
        <option value="อังคาร">อังคาร</option>
        <option value="พุธ">พุธ</option>
        <option value="พฤหัสบดี">พฤหัสบดี</option>
        <option value="ศุกร์">ศุกร์</option>
        <option value="เสาร์">เสาร์</option>
        <option value="อาทิตย์">อาทิตย์</option>
      </select><br>

        <label>เวลาเรียน (เริ่ม - จบ):</label>
        <input type="time" name="startTime"> ถึง <input type="time" name="endTime"><br>
        <label>อาจารย์ผู้สอน:</label>
        <input type="text" name="teacher"><br>
        <button type="button" class="save-btn">💾 บันทึก</button>
      </form>
    </div>

    <!-- Tab 2 -->
    <div id="tab2-${index}" class="tab-content">
      <p>📅 ตารางเรียนของวิชา ${title}</p>
    </div>

    <!-- Tab 3 -->
    <div id="tab3-${index}" class="tab-content">
      <h4>วิธีการคิดคะแนน</h4>
      <div class="tabs sub-tabs">
        <button class="tab-btn active" data-tab="sub1-${index}">รายการเก็บคะแนน</button>
        <button class="tab-btn" data-tab="sub2-${index}">Weight (%)</button>
        <button class="tab-btn" data-tab="sub3-${index}">คะแนนจริง</button>
      </div>

      <div id="sub1-${index}" class="tab-content active">
        <button class="add-item-btn">➕ เพิ่มรายการ</button>
        <table class="score-list"><tr><th>รายการ</th><th>คะแนนเต็ม</th><th>จัดการ</th></tr></table>
      </div>

      <div id="sub2-${index}" class="tab-content">
        <button class="add-weight-btn">➕ เพิ่ม Weight</button>
        <table class="weight-list"><tr><th>หัวข้อ</th><th>เปอร์เซ็นต์</th><th>จัดการ</th></tr></table>
      </div>

      <div id="sub3-${index}" class="tab-content">
        <button class="add-score-btn">➕ เพิ่มคะแนนจริง</button>
        <table class="real-score-list"><tr><th>หัวข้อ</th><th>คะแนน</th><th>จัดการ</th></tr></table>
        <p><strong>รวมคะแนนทั้งหมด:</strong> <span class="total-score">0</span></p>
      </div>
    </div>

    <!-- Tab 4 -->
    <div id="tab4-${index}" class="tab-content" data-course="${index}">
      <h4>📂 ชิ้นงานเก็บคะแนน และวันเวลาส่ง</h4>
    </div>
  `;
}

// ✅ รวมฟังก์ชันระบบทั้งหมด
function activateAllSystems(scope) {
  activateMainTabs(scope);
  activateSubTabs(scope);
  addCourseEditDelete(scope);
  setupCourseForm(scope);
  setupScoreSystem(scope);
  setupAssignments(scope);
}

// ✅ ระบบแท็บหลัก
function activateMainTabs(scope) {
  const mainTabButtons = scope.querySelectorAll(".main-tabs .tab-btn");
  const tabContents = scope.querySelectorAll(".tab-content");

  mainTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      mainTabButtons.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((tc) => tc.classList.remove("active"));
      btn.classList.add("active");
      scope.querySelector(`#${btn.dataset.tab}`).classList.add("active");
    });
  });
}

// ✅ ระบบแท็บย่อย
function activateSubTabs(scope) {
  const subTabs = scope.querySelectorAll(".sub-tabs");
  subTabs.forEach((group) => {
    const buttons = group.querySelectorAll(".tab-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const parent = group.closest(".tab-content");
        if (!parent) return;
        const subButtons = group.querySelectorAll(".tab-btn");
        const subContents = parent.querySelectorAll(".tab-content");
        subButtons.forEach((b) => b.classList.remove("active"));
        subContents.forEach((tc) => tc.classList.remove("active"));
        btn.classList.add("active");
        const target = parent.querySelector(`#${btn.dataset.tab}`);
        if (target) target.classList.add("active");
      });
    });
  });
}
function addCourseEditDelete(scope) {
  const editBtn = scope.querySelector(".edit-btn");
  const deleteBtn = scope.querySelector(".delete-btn");
  const id = scope.dataset.id;

  // 🟦 แก้ไขข้อมูลเต็ม
  editBtn.addEventListener("click", async () => {
    if (!id) return alert("ไม่พบข้อมูลวิชา");

    // โหลดข้อมูลเก่าจาก DB
    const res = await fetch(`http://localhost:3000/api/schedule/${id}`);
    const oldData = await res.json();

    // หาแบบฟอร์มใน TAB1 (course-detail-form)
    const form = scope.querySelector(".course-detail-form");

    // ใส่ค่าเดิมลงฟอร์ม
    form.courseName.value = oldData.subject || "";
    form.credit.value = oldData.credit || "";
    form.day.value = oldData.day || "";

    const [start, end] = oldData.time.split("-");
    form.startTime.value = start || "";
    form.endTime.value = end || "";
    form.teacher.value = oldData.teacher || "";

    // ตั้ง flag เพื่อให้ Save → update
    form.dataset.editId = id;

    // เปิด TAB รายละเอียดวิชา
    scope.querySelector(`.main-tabs .tab-btn[data-tab^="tab1"]`).click();
  });

  // 🟥 ลบข้อมูล
  deleteBtn.addEventListener("click", async () => {
    if (!confirm("ต้องการลบวิชานี้หรือไม่?")) return;

    await fetch(`http://localhost:3000/api/deleteSchedule/${id}`, {
      method: "DELETE"
    });

    alert("ลบเรียบร้อย");
    loadCourses();
  });
}

// ✅ ฟอร์มรายละเอียดวิชา

function setupCourseForm(scope) {
  const form = scope.querySelector(".course-detail-form");
  const saveBtn = form.querySelector(".save-btn");

  saveBtn.addEventListener("click", async () => {
    const subject = form.courseName.value.trim();
    const credit = form.credit.value.trim();
    const day = form.day.value.trim();
    const startTime = form.startTime.value.trim();
    const endTime = form.endTime.value.trim();
    const teacher = form.teacher.value.trim();

    if (!subject || !day || !startTime || !endTime) {
      alert("⚠️ กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    const time = `${startTime}-${endTime}`;

    // 🟦 ถ้ามี editId → แก้ไขข้อมูล
    if (form.dataset.editId) {
      const id = form.dataset.editId;

      await fetch(`http://localhost:3000/api/updateSchedule/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, day, time, credit, teacher }),
      });

      alert("อัปเดตข้อมูลสำเร็จ");

      delete form.dataset.editId;
      loadCourses();
      return;
    }

    // 🟩 ถ้าไม่มี editId → เพิ่มใหม่
    try {
      const res = await fetch("http://localhost:3000/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, day, time, credit, teacher }),
      });
      const j = await res.json();
      alert(j.message || "เพิ่มข้อมูลสำเร็จ");
      loadCourses();
    } catch (err) {
      alert("❌ ไม่สามารถเชื่อมต่อฐานข้อมูลได้");
    }
  });
}

// ✅ ระบบคะแนน
function setupScoreSystem(scope) {
  const weightList = scope.querySelector(".weight-list");
  const scoreList = scope.querySelector(".real-score-list");
  const totalScoreText = scope.querySelector(".total-score");

  scope.querySelector(".add-item-btn").addEventListener("click", () => {
    const name = prompt("ชื่อรายการ:");
    const max = prompt("คะแนนเต็ม:");
    if (!name || !max) return;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${name}</td><td>${max}</td><td><button class="delete-btn">ลบ</button></td>`;
    row.querySelector(".delete-btn").addEventListener("click", () => row.remove());
    scope.querySelector(".score-list").appendChild(row);
  });

  scope.querySelector(".add-weight-btn").addEventListener("click", () => {
    const name = prompt("ชื่อหัวข้อ:");
    const percent = parseFloat(prompt("เปอร์เซ็นต์ (0-100):"));
    if (!name || isNaN(percent)) return;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${name}</td><td>${percent}%</td><td><button class="delete-btn">ลบ</button></td>`;
    row.dataset.name = name;
    row.dataset.weight = percent;
    row.querySelector(".delete-btn").addEventListener("click", () => {
      row.remove();
      calculateTotal();
    });
    weightList.appendChild(row);
  });

  scope.querySelector(".add-score-btn").addEventListener("click", () => {
    const name = prompt("ชื่อหัวข้อ:");
    const score = parseFloat(prompt("คะแนนที่ได้:"));
    if (!name || isNaN(score)) return;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${name}</td><td>${score}</td><td><button class="delete-btn">ลบ</button></td>`;
    row.dataset.name = name;
    row.dataset.score = score;
    row.querySelector(".delete-btn").addEventListener("click", () => {
      row.remove();
      calculateTotal();
    });
    scoreList.appendChild(row);
    calculateTotal();
  });

  function calculateTotal() {
    const weights = {};
    weightList.querySelectorAll("tr[data-name]").forEach((row) => {
      weights[row.dataset.name] = parseFloat(row.dataset.weight);
    });

    let total = 0;
    scoreList.querySelectorAll("tr[data-name]").forEach((row) => {
      const name = row.dataset.name;
      const score = parseFloat(row.dataset.score);
      const weight = weights[name] || 0;
      total += (score * weight) / 100;
    });

    totalScoreText.textContent = total.toFixed(2);
  }
}

// ✅ ระบบชิ้นงาน
function setupAssignments(scope) {
  const idx = courseCount;
  const assignmentContainer = scope.querySelector(`#tab4-${idx}`);
  const addBtn = document.createElement("button");
  addBtn.textContent = "➕ เพิ่มชิ้นงาน";
  addBtn.classList.add("add-btn");
  assignmentContainer.prepend(addBtn);

  const table = document.createElement("table");
  table.innerHTML = `
    <tr>
      <th>ชื่อชิ้นงาน</th>
      <th>รายละเอียด</th>
      <th>วันที่ส่ง</th>
      <th>เวลา</th>
      <th>จัดการ</th>
    </tr>`;
  assignmentContainer.appendChild(table);

  addBtn.addEventListener("click", () => {
    const name = prompt("ชื่อชิ้นงาน:");
    if (!name) return;
    const detail = prompt("รายละเอียดเพิ่มเติม:");
    const date = prompt("วันที่ส่ง (YYYY-MM-DD):");
    const time = prompt("เวลา (HH:MM):");
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${name}</td>
      <td>${detail || "-"}</td>
      <td>${date || "-"}</td>
      <td>${time || "-"}</td>
      <td><button class="delete-btn">ลบ</button></td>`;
    row.querySelector(".delete-btn").addEventListener("click", () => row.remove());
    table.appendChild(row);
  });
}
// ======================== Render Weekly Schedule ==========================

// mapping วัน → index คอลัมน์
const dayMap = {
  "จันทร์": 1,
  "อังคาร": 2,
  "พุธ": 3,
  "พฤหัสบดี": 4,
  "ศุกร์": 5,
  "เสาร์": 6,
  "อาทิตย์": 7
};

// ขนาดช่องเวลา
const HOUR_HEIGHT = 70;       // ความสูงของ 1 ชั่วโมงในตาราง
const HEADER_HEIGHT = 45;     // ความสูงของแถวหัวตารางด้านบน

function createWeeklyGrid(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.style.position = "relative";
  container.style.width = "100%";

  let html = `
    <div class="weekly-grid-header" style="
      display: grid;
      grid-template-columns: 80px repeat(7, 1fr);
      background:#fafafa;
      border:1px solid #ddd;
      border-bottom:none;
      padding:5px 0;
      font-weight:bold;
      text-align:center;
    ">
      <div>เวลา</div>
      <div>จันทร์</div>
      <div>อังคาร</div>
      <div>พุธ</div>
      <div>พฤหัสบดี</div>
      <div>ศุกร์</div>
      <div>เสาร์</div>
      <div>อาทิตย์</div>
    </div>

    <div class="weekly-grid-body" style="
      display: grid;
      grid-template-columns: 80px repeat(7, 1fr);
      border: 1px solid #ddd;
      position: relative;
    ">
  `;

  // แถวเวลา (8:00 - 20:00)
  for (let h = 8; h <= 20; h++) {
    html += `
      <div style="border-bottom:1px solid #eee; padding:4px; font-size:12px;">
        ${h}:00
      </div>
    `;
    for (let i = 0; i < 7; i++) {
      html += `<div style="border-bottom:1px solid #eee; border-left:1px solid #f4f4f4;"></div>`;
    }
  }

  html += `</div>`;
  container.innerHTML = html;
}


// =====================================================
// วาด block ลงตารางเรียนให้ตรงช่องเวลา
// =====================================================
function renderScheduleBlocks(containerId, scheduleData) {
  const container = document.getElementById(containerId);
  if (!container) return;

  scheduleData.forEach(item => {
    const [start, end] = item.time.split("-");
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);

    const dayIndex = dayMap[item.day];
    if (!dayIndex) return;

    const block = document.createElement("div");
    block.className = "course-block";

    // minute offset จาก 08:00
    const startMinutes = sh * 60 + sm;
    const baseMinutes = 8 * 60;
    const minuteOffset = startMinutes - baseMinutes;

    const topPos = (minuteOffset / 60) * HOUR_HEIGHT;
    const durationHeight = ((eh * 60 + em) - (sh * 60 + sm)) / 60 * HOUR_HEIGHT;

    // จัดตำแหน่ง block ให้ตรงวันและเวลา
    block.style.position = "absolute";
    block.style.top = `${topPos + HEADER_HEIGHT}px`;
    block.style.left = `calc(${dayIndex} * (100% / 8) + 10px)`;
    block.style.width = "calc((100% / 8) - 20px)";
    block.style.height = `${durationHeight}px`;
    block.style.background = "#3498db";
    block.style.color = "white";
    block.style.padding = "5px";
    block.style.borderRadius = "8px";
    block.style.boxShadow = "0 2px 6px rgba(0,0,0,0.15)";
    block.style.fontSize = "12px";
    block.style.overflow = "hidden";

    block.innerHTML = `
      <strong>${item.subject}</strong><br>
      ${item.time}
    `;

    container.appendChild(block);
  });
}
// ============ LIVE SEARCH เฉพาะชื่อวิชา + วันเรียน =============
function enableLiveSearch() {
  const nameInput = document.getElementById("courseName");
  const dayInput = document.getElementById("courseDay");

  function filterList() {
    const name = nameInput.value.toLowerCase();
    const day = dayInput.value.toLowerCase();

    document.querySelectorAll("#courseList .course-card").forEach(card => {
      const subject = card.querySelector(".subject-name")?.textContent.toLowerCase() || "";
      const text = card.textContent.toLowerCase();

      const match =
        subject.includes(name) &&    // ✔ กรองจากชื่อวิชา
        text.includes(day);          // ✔ กรองจากวัน

      card.style.display = match ? "block" : "none";
    });
  }

  nameInput.addEventListener("input", filterList);
  dayInput.addEventListener("input", filterList);
}

