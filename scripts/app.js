document.addEventListener("DOMContentLoaded", () => {
  const semesterSelect = document.getElementById("semester");
  const coursesTableBody = document.getElementById("courses");
  const calculateGPAButton = document.getElementById("calculate-gpa");
  const gpaResultSection = document.getElementById("gpa-result");
  const gpaDisplay = document.getElementById("gpa");
  const gpaEmoji = document.getElementById("gpa-emoji");

  let selectedSemester = null;

  // Grade mappings
  const letterGradeToGPA = {
    "A+": 4.00, "A": 3.75, "A-": 3.50, "B+": 3.25, "B": 3.00,
    "B-": 2.75, "C+": 2.50, "C": 2.25, "C-": 2.00, "F": 0.00
  };

  const gpaOptions = [4, 3.75, 3.50, 3.25, 3.00, 2.75, 2.50, 2.25, 2.00, 0];
  const letterGradeOptions = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "F"];

  // Populate semester dropdown
  courses.forEach((semester, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = semester.name;
    semesterSelect.appendChild(option);
  });

  // Handle semester selection
  semesterSelect.addEventListener("change", (event) => {
    const semesterIndex = event.target.value;
    coursesTableBody.innerHTML = "";
    calculateGPAButton.style.display = "none";
    gpaResultSection.style.display = "none";

    if (semesterIndex !== "") {
      selectedSemester = courses[semesterIndex];
      renderCourses(selectedSemester.courses);
      calculateGPAButton.style.display = "block";
    } else {
      selectedSemester = null;
    }
  });

  // Render courses in table
  function renderCourses(courseArray) {
    coursesTableBody.innerHTML = "";
    courseArray.forEach((course, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${course.code}</td>
        <td>${course.title}</td>
        <td>${course.credits}</td>
        <td>
          <div class="grade-input-container">
            <div class="input-group">
              <label class="input-label">Marks (0-100)</label>
              <input type="number" class="grade-input marks-input" data-index="${index}" data-credits="${course.credits}" placeholder="0-100" min="0" max="100" />
            </div>
            <div class="input-group">
              <label class="input-label">GPA</label>
              <select class="grade-input gpa-select" data-index="${index}" data-credits="${course.credits}">
                <option value="">--</option>
                ${gpaOptions.map(gpa => `<option value="${gpa}">${gpa.toFixed(2)}</option>`).join('')}
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">Letter</label>
              <select class="grade-input letter-select" data-index="${index}" data-credits="${course.credits}">
                <option value="">--</option>
                ${letterGradeOptions.map(grade => `<option value="${grade}">${grade}</option>`).join('')}
              </select>
            </div>
          </div>
        </td>
      `;
      coursesTableBody.appendChild(row);

      // Add event listeners for syncing inputs
      const marksInput = row.querySelector('.marks-input');
      const gpaSelect = row.querySelector('.gpa-select');
      const letterSelect = row.querySelector('.letter-select');

      marksInput.addEventListener('input', () => syncFromMarks(marksInput, gpaSelect, letterSelect));
      gpaSelect.addEventListener('change', () => syncFromGPA(gpaSelect, marksInput, letterSelect));
      letterSelect.addEventListener('change', () => syncFromLetter(letterSelect, marksInput, gpaSelect));
    });
  }

  // Sync functions to keep all inputs in sync
  function syncFromMarks(marksInput, gpaSelect, letterSelect) {
    const marks = parseFloat(marksInput.value);
    if (isNaN(marks) || marks < 0 || marks > 100) {
      gpaSelect.value = "";
      letterSelect.value = "";
      return;
    }
    const gradePoint = getGradePoint(marks);
    if (gradePoint !== null) {
      gpaSelect.value = gradePoint;
      letterSelect.value = getLetterFromGPA(gradePoint);
    }
  }

  function syncFromGPA(gpaSelect, marksInput, letterSelect) {
    const gpa = parseFloat(gpaSelect.value);
    if (isNaN(gpa)) {
      marksInput.value = "";
      letterSelect.value = "";
      return;
    }
    letterSelect.value = getLetterFromGPA(gpa);
    marksInput.value = ""; // Clear marks as it's not a direct conversion
    marksInput.placeholder = "N/A";
  }

  function syncFromLetter(letterSelect, marksInput, gpaSelect) {
    const letter = letterSelect.value;
    if (!letter) {
      marksInput.value = "";
      gpaSelect.value = "";
      return;
    }
    gpaSelect.value = letterGradeToGPA[letter];
    marksInput.value = ""; // Clear marks as it's not a direct conversion
    marksInput.placeholder = "N/A";
  }

  function getLetterFromGPA(gpa) {
    for (const [letter, point] of Object.entries(letterGradeToGPA)) {
      if (point === gpa) return letter;
    }
    return "";
  }

  // Handle GPA calculation
  calculateGPAButton.addEventListener("click", () => {
    const rows = document.querySelectorAll("#courses tr");
    let totalCredits = 0;
    let totalGradePoints = 0;

    rows.forEach((row) => {
      const gpaSelect = row.querySelector('.gpa-select');
      const credits = parseFloat(gpaSelect.dataset.credits);
      const gpa = parseFloat(gpaSelect.value);

      if (!isNaN(gpa) && gpa >= 0) {
        totalCredits += credits;
        totalGradePoints += gpa * credits;
      }
    });

    const gpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : "0.00";
    gpaDisplay.textContent = gpa;
    gpaEmoji.textContent = getGPAEmoji(parseFloat(gpa));
    gpaResultSection.style.display = "block";
  });

  // Get comparative emoji based on GPA
  function getGPAEmoji(gpa) {
    if (gpa >= 3.75) return "🌟 Excellent!";
    if (gpa >= 3.50) return "🎉 Great!";
    if (gpa >= 3.00) return "👍 Good!";
    if (gpa >= 2.50) return "😊 Fair";
    if (gpa >= 2.00) return "📚 Keep Trying!";
    return "💪 Don't Give Up!";
  }

  // Convert grade (0-100) to grade point
  function getGradePoint(grade) {
    const gradeEntry = grades.find((entry) => {
      const range = entry.percentage.match(/(\d+)%/g);
      if (range && range.length === 2) {
        const lower = parseFloat(range[0]);
        const upper = parseFloat(range[1]);
        return grade >= lower && grade < upper;
      } else if (entry.percentage.includes("above")) {
        const lower = parseFloat(entry.percentage);
        return grade >= lower;
      }
      return false;
    });
    return gradeEntry ? gradeEntry.grade_point : null;
  }
});