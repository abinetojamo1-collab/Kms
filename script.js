// LOAD DATA
let people = JSON.parse(localStorage.getItem("kebelePeople") || "[]");
let editingId = null;

const personForm = document.getElementById("personForm");

// Form field id -> record property
const fields = {
    fullName: "name", age: "age", gender: "gender", house: "house",
    children: "children", maleChildren: "maleChildren",
    femaleChildren: "femaleChildren", adults: "adults", phone: "phone",
    address: "address", service: "service", status: "status", date: "date"
};
const numberFields = ["age", "children", "maleChildren", "femaleChildren", "adults"];

// SAVE DATA
function saveData() {
    localStorage.setItem("kebelePeople", JSON.stringify(people));
}

// DASHBOARD
function updateDashboard() {
    const totalChildren = people.reduce((sum, p) => sum + Number(p.children || 0), 0);
    const totalAdults = people.reduce((sum, p) => sum + Number(p.adults || 0), 0);

    document.getElementById("totalPeople").textContent = people.length;
    document.getElementById("totalChildren").textContent = totalChildren;
    document.getElementById("totalMembers").textContent = totalChildren + totalAdults;
}

// DISPLAY RECORDS
function displayPeople(list = people) {
    const table = document.getElementById("peopleTable");
    table.innerHTML = "";

    list.forEach(person => {
        const row = document.createElement("tr");

        [person.id, ...Object.values(fields).map(key => person[key])].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        const action = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit";
        editButton.onclick = () => editPerson(person.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";
        deleteButton.onclick = () => deletePerson(person.id);

        action.append(editButton, deleteButton);
        row.appendChild(action);
        table.appendChild(row);
    });

    updateDashboard();
}

// REGISTER AND UPDATE
personForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const person = { id: editingId || Date.now() };

    for (const [inputId, key] of Object.entries(fields)) {
        const value = document.getElementById(inputId).value.trim();
        person[key] = numberFields.includes(key) ? Number(value) : value;
    }

    if (person.maleChildren + person.femaleChildren !== person.children) {
        alert("Male and female children must equal total children.");
        return;
    }

    if (person.adults < 1) {
        alert("Enter at least one adult.");
        return;
    }

    if (editingId !== null) {
        people = people.map(p => (p.id === editingId ? person : p));
        editingId = null;
        document.getElementById("saveButton").textContent = "Save Registration";
    } else {
        people.push(person);
    }

    saveData();
    personForm.reset();
    applyFilters();
    alert("Registration saved successfully!");
});

// EDIT RECORD
function editPerson(id) {
    const p = people.find(person => person.id === id);
    if (!p) return;

    editingId = id;

    for (const [inputId, key] of Object.entries(fields)) {
        document.getElementById(inputId).value = p[key];
    }

    document.getElementById("saveButton").textContent = "Update Registration";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// DELETE RECORD
function deletePerson(id) {
    if (!confirm("Are you sure you want to delete this record?")) return;

    people = people.filter(p => p.id !== id);

    // Leave edit mode if the record being edited was deleted
    if (editingId === id) {
        editingId = null;
        personForm.reset();
        document.getElementById("saveButton").textContent = "Save Registration";
    }

    saveData();
    applyFilters();
}

// SEARCH AND SERVICE FILTER
function applyFilters() {
    const keyword = document.getElementById("search").value.toLowerCase();
    const selectedService = document.getElementById("serviceFilter").value;

    const filtered = people.filter(p => {
        const matchesSearch = [p.name, p.house, p.address]
            .some(text => text.toLowerCase().includes(keyword));
        const matchesService =
            selectedService === "All Services" || p.service === selectedService;
        return matchesSearch && matchesService;
    });

    displayPeople(filtered);
}

document.getElementById("search").addEventListener("input", applyFilters);
document.getElementById("serviceFilter").addEventListener("change", applyFilters);

// INITIAL DISPLAY
displayPeople();
