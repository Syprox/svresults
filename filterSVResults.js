/* фільтрація робіт у результатах */

if (document.getElementById("filterForm")) {
  var filtered = false;
  var worksCount = document.querySelectorAll(".work").length;
  const teacherSelect = document.getElementById("teacherFilter");
  const schoolSelect = document.getElementById("schoolFilter");

  // Збираємо унікальні значення
  const teachers = new Set();
  const schools = new Set();

  document.querySelectorAll(".work").forEach((card) => {
    const teacherEl = card.querySelector(".teacher");
    const schoolEl = card.querySelector(".school");

    if (teacherEl && teacherEl.textContent.trim() !== "") {
      teachers.add(teacherEl.textContent.trim());
    }
    if (schoolEl && schoolEl.textContent.trim() !== "") {
      schools.add(schoolEl.textContent.trim());
    }
  });

  // Перетворюємо Set у масив і сортуємо за абеткою
  const sortedTeachers = Array.from(teachers).sort((a, b) =>
    a.localeCompare(b, "uk"),
  );
  const sortedSchools = Array.from(schools).sort((a, b) =>
    a.localeCompare(b, "uk"),
  );

  // Додаємо унікальні значення до списків
  sortedTeachers.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    teacherSelect.appendChild(opt);
  });

  sortedSchools.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    schoolSelect.appendChild(opt);
  });

  // Фільтрація
  document
    .getElementById("filterForm")
    .addEventListener("submit", async function (e) {
      e.preventDefault();
      filtered = true;

      try {
        const nomination = document
          .getElementById("nominationFilter")
          .value.toLowerCase();
        const category = document
          .getElementById("categoryFilter")
          .value.toLowerCase();
        const teacher = document
          .getElementById("teacherFilter")
          .value.toLowerCase();
        const school = document
          .getElementById("schoolFilter")
          .value.toLowerCase();
        const student = document
          .getElementById("studentFilter")
          .value.toLowerCase();
        let visibleCount = 0;

        document.querySelectorAll(".work").forEach((card) => {
          const stud = card
            .querySelector(".participant")
            .textContent.toLowerCase();
          const nom = card
            .querySelector(".nomination")
            .textContent.toLowerCase();
          const cat = card.querySelector(".category").textContent.toLowerCase();

          const teach = card.querySelector(".teacher")
            ? card.querySelector(".teacher").textContent.toLowerCase()
            : "";
          const sch = card.querySelector(".school")
            ? card.querySelector(".school").textContent.toLowerCase()
            : "";

          const matchNom = !nomination || nom.includes(nomination);
          const matchCat = !category || cat.includes(category);
          const matchTeach = !teacher || teach.includes(teacher);
          const matchSch = !school || sch.includes(school);
          const matchStud = !student || stud.includes(student);

          if (matchNom && matchCat && matchTeach && matchSch && matchStud) {
            card.style.display = "flex";
            visibleCount++;
            card
              .querySelector("a[href^='https://drive.google.com/thumbnail']")
              .setAttribute("data-fancybox", "gallery");
          } else {
            card.style.display = "none";
            card
              .querySelector("a[href^='https://drive.google.com/thumbnail']")
              .setAttribute("data-fancybox", "galleryfiltered");
          }
        });
        // Якщо жодної картки не видно → показати повідомлення
        const noResults = document.getElementById("noResults");
        if (visibleCount == 0) {
          noResults.style.display = "block";
        } else {
          noResults.style.display = "none";
          if (visibleCount == worksCount) {
            !filtered;
          }
        }
      } finally {
      }
    });
  // Кнопка "Очистити"
  document.getElementById("resetBtn").addEventListener("click", function () {
    const form = document.getElementById("filterForm");
    form.reset(); // скидає всі поля форми
    if (filtered) {
      // Показати всі картки знову
      document.querySelectorAll(".work").forEach((card) => {
        card.style.display = "flex";

        // Повернути атрибут data-fancybox для всіх карток
        card
          .querySelectorAll("a[href^='https://drive.google.com/thumbnail']")
          .forEach((link) => {
            link.setAttribute("data-fancybox", "gallery");
          });
      });

      // Приховати повідомлення "не знайдено"
      const noResults = document.getElementById("noResults");
      if (noResults) {
        noResults.style.display = "none";
      }
      !filtered;
    }
  });
}

/* фільтрація робіт у результатах кінець */
