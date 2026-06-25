const SUPABASE_URL = "https://euwwlymtgdydobnasqfv.supabase.co";
const SUPABASE_KEY = "sb_publishable_tA1Thp5fRPcdGY5FhlTUAQ_Ojp7uJm6";

const { createClient } = supabase;

const supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let editingNoteId = null;

// LOAD NOTES
async function loadNotes() {

    const { data, error } = await supabaseClient
        .from("llaga-notes-app")
        .select("*")
        .order("pinned", { ascending: false })
        .order("id", { ascending: false });

    if (error) {
        console.error(error);
        return;
    }

    const notesList = document.getElementById("notesList");

    notesList.innerHTML = "";

    data.forEach(note => {

        notesList.innerHTML += `
            <div class="note ${note.pinned ? "pinned" : ""}">

                <div class="note-title">
                    ${note.title}
                </div>

                <div class="note-buttons">

                    <button onclick="editNote(${note.id})">
                        Edit
                    </button>

                    <button onclick="deleteNote(${note.id})">
                        Delete
                    </button>

                    <button onclick="togglePin(${note.id}, ${note.pinned})">
                        ${note.pinned ? "Unpin" : "Pin"}
                    </button>

                </div>

            </div>
        `;
    });
}

// ADD OR UPDATE NOTE
async function addNote() {

    const input = document.getElementById("noteInput");
    const title = input.value.trim();

    if (!title) {
        alert("Please enter a note.");
        return;
    }

    if (editingNoteId !== null) {

        const { error } = await supabaseClient
            .from("llaga-notes-app")
            .update({
                title: title
            })
            .eq("id", editingNoteId);

        if (error) {
            console.error(error);
            alert("Failed to update note.");
            return;
        }

        alert("✅ Note updated successfully!");

        editingNoteId = null;

        document.getElementById("saveBtn").textContent = "Add Note";

    } else {

        const { error } = await supabaseClient
            .from("llaga-notes-app")
            .insert([
                {
                    title: title,
                    pinned: false
                }
            ]);

        if (error) {
            console.error(error);
            alert("Failed to add note.");
            return;
        }

        alert("✅ Note added successfully!");
    }

    input.value = "";

    loadNotes();
}

// EDIT NOTE
async function editNote(id) {

    const { data, error } = await supabaseClient
        .from("llaga-notes-app")
        .select("*")
        .eq("id", id)
        .single();

    if (error) {
        console.error(error);
        return;
    }

    document.getElementById("noteInput").value = data.title;

    document.getElementById("saveBtn").textContent = "Update Note";

    editingNoteId = id;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// DELETE NOTE
async function deleteNote(id) {

    const confirmed = confirm(
        "⚠️ Are you sure you want to delete this note?\n\nThis action cannot be undone."
    );

    if (!confirmed) return;

    const { error } = await supabaseClient
        .from("llaga-notes-app")
        .delete()
        .eq("id", id);

    if (error) {
        console.error(error);
        alert("Failed to delete note.");
        return;
    }

    alert("✅ Note deleted successfully!");

    loadNotes();
}

// PIN / UNPIN
async function togglePin(id, currentStatus) {

    const { error } = await supabaseClient
        .from("llaga-notes-app")
        .update({
            pinned: !currentStatus
        })
        .eq("id", id);

    if (error) {
        console.error(error);
        return;
    }

    loadNotes();
}

// START APP
loadNotes();